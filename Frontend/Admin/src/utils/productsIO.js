import * as XLSX from "xlsx";
import { categories, statuses } from "../data/productsData";

const fields = ["code", "name", "description", "category", "price", "status", "quantity", "unit", "image", "categoryId", "roast", "flavors", "origin"];

export async function readRows(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "json") {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data))
      throw new Error("JSON phải là một mảng sản phẩm.");
    return data.map((row, i) => ({ data: row || {}, line: i + 1 }));
  }
  if (ext === "xml") {
    const doc = new DOMParser().parseFromString(
      await file.text(),
      "application/xml",
    );
    if (doc.querySelector("parsererror"))
      throw new Error("File XML sai cú pháp.");
    return [...doc.querySelectorAll("product")].map((node, i) => ({
      data: Object.fromEntries(
        [...node.children].map((c) => [c.tagName, c.textContent]),
      ),
      line: i + 1,
    }));
  }
  if (ext === "xlsx" || ext === "xls") {
    const book = XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], {
      defval: "",
    });
    return rows.map((row, i) => ({
      data: row,
      line: (row.__rowNum__ ?? i + 1) + 1,
    }));
  }
  throw new Error("Chỉ hỗ trợ file .xlsx, .xls, .json, .xml");
}

export function validateRows(rows, existing) {
  const codes = new Set(existing.map((p) => p.code));
  const valid = [];
  const errors = [];
  rows.forEach(({ data, line }) => {
    const text = (key) => String(data[key] ?? "").trim();
    const p = {
      code: text("code").toUpperCase(),
      name: text("name"),
      description: text("description"),
      category: text("category"),
      price: Number(data.price),
      status: text("status") || statuses[0],
      hasOrders: false,
    };
    const problems = [
      !p.code && "thiếu mã",
      codes.has(p.code) && `trùng mã ${p.code}`,
      !p.name && "thiếu tên",
      !categories.includes(p.category) && "loại không hợp lệ",
      !(p.price > 0) && "giá phải lớn hơn 0",
      !statuses.includes(p.status) && "trạng thái không hợp lệ",
    ].filter(Boolean);
    if (problems.length)
      return errors.push(`Dòng ${line}: ${problems.join(", ")}`);
    valid.push(p);
    codes.add(p.code);
  });
  return { valid, errors, total: rows.length };
}

export function exportProducts(products, format) {
  const rows = products.map((p) =>
    Object.fromEntries(fields.map((f) => [f, p[f]])),
  );
  if (format === "xlsx") {
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.json_to_sheet(rows, { header: fields }),
      "Products",
    );
    return XLSX.writeFile(book, "san-pham.xlsx");
  }
  const escape = (v) =>
    String(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const toXml = (r) =>
    `  <product>${fields.map((f) => `<${f}>${escape(r[f])}</${f}>`).join("")}</product>`;
  const content =
    format === "json"
      ? JSON.stringify(rows, null, 2)
      : `<?xml version="1.0" encoding="UTF-8"?>\n<products>\n${rows.map(toXml).join("\n")}\n</products>`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content]));
  link.download = `san-pham.${format}`;
  link.click();
  URL.revokeObjectURL(link.href);
}
