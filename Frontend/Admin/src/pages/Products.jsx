import { useEffect, useState } from "react";
import ProductsHeader from "../components/products/ProductsHeader";
import ProductFilters from "../components/products/ProductFilters";
import ProductTable from "../components/products/ProductTable";
import ProductModal from "../components/products/ProductModal";
import { statuses, PAGE_SIZE } from "../data/productsData";
import { readRows, exportProducts } from "../utils/productsIO";
import { all, query, request, session, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";

const fromProduct = (p) => ({
  code: p.ProductID, name: p.ProductName, description: p.Description || "",
  category: p.ProductType, categoryId: p.categoryId || "", price: p.Price,
  image: p.PathImage || "", unit: p.Unit, quantity: p.Quantity,
  roast: p.roastLevel || "", flavors: p.flavorNotes || "", origin: p.origin || "",
  created: p.CreateDate, updated: p.UpdateDate,
  status: statuses[p.isActive ? 0 : 1],
});

function productBody(data, mode) {
  return {
    ...(mode === "add" ? { ProductID: data.code || undefined, Quantity: Number(data.quantity || 0) } : {}),
    ProductName: data.name, ProductType: data.category, Price: Number(data.price),
    Description: data.description, Unit: data.unit || "gói", PathImage: data.image || null,
    categoryId: data.categoryId || null, roastLevel: data.roast || null,
    flavorNotes: data.flavors || null, origin: data.origin || null,
    isActive: data.status !== statuses[1],
  };
}

const toggle = (list, item) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

function Products() {
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    status: "all",
  });
  const [selected, setSelected] = useState([]);
  const [hidden, setHidden] = useState([]);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // { mode: "add" | "edit" | "view", product }
  const [report, setReport] = useState(null);

  const canDelete = session()?.user.role === "ADMIN";
  const [operation, setOperation] = useState("");
  const params = {
    search: filters.search.trim(),
    productType: filters.category === "all" ? "" : filters.category,
    status: filters.status === "all" ? "" : filters.status === statuses[0] ? "active" : "inactive",
  };
  const listPath = query("/products", { ...params, page, limit: PAGE_SIZE });
  const resource = useResource(() => request(listPath), listPath);
  const choices = useResource(async () => {
    const [catalog, types] = await Promise.all([all("/categories"), all("/products")]);
    return { categories: catalog, types: [...new Set(types.map((item) => item.ProductType))].sort() };
  });
  const mutation = useMutation(() => { resource.reload(); choices.reload(); });
  const products = resource.data?.items.map(fromProduct) || [];
  const totalPages = Math.max(1, resource.data?.meta.totalPages || 1);
  const currentPage = page;
  const rows = products;

  const add = () => setModal({
    mode: "add",
    product: { code: "", name: "", description: "", category: "", categoryId: "", price: "",
      image: "", unit: "gói", quantity: 0, roast: "", flavors: "", origin: "", status: statuses[0] },
  });

  const open = (mode) => (product) => {
    if (product) setModal({ mode, product });
  };

  const save = (data) => mutation.run(
    () => request(modal.mode === "add" ? "/products" : "/products/" + encodeURIComponent(data.code),
      modal.mode === "add" ? "POST" : "PATCH", productBody(data, modal.mode)),
    () => { if (modal.mode === "add") setPage(1); setModal(null); },
  );

  const copy = (codes) => mutation.run(async () => {
    const results = [];
    for (const code of codes) {
      try {
        const copy = await request("/products/" + encodeURIComponent(code) + "/duplicate", "POST");
        results.push(code + " → " + copy.ProductID);
      } catch (error) { results.push(code + " · " + error.message); }
    }
    return results;
  }, (results) => { setOperation(results.join(" · ")); setSelected([]); setPage(1); });

  const remove = () => {
    if (!canDelete || !selected.length || mutation.busy ||
      !window.confirm(`Xử lý xóa ${selected.length} sản phẩm đã chọn? Sản phẩm có lịch sử mua sẽ được ngừng kinh doanh.`)) return;
    mutation.run(() => request("/products/batch-delete", "POST", { ids: selected }), ({ results }) => {
      const labels = { deleted: "đã xóa", inactive: "đã ngừng kinh doanh" };
      setOperation(results.map((item) => item.id + " · " + (labels[item.status] || item.error)).join(" · "));
      setSelected(results.filter((item) => item.status === "failed").map((item) => item.id));
      setPage(1);
    });
  };

  const importFile = (file) => mutation.run(async () => {
    const rows = await readRows(file);
    const errors = [];
    const valid = [];
    for (const { data, line } of rows) {
      try {
        const code = String(data.ProductID ?? data.code ?? "").trim();
        const name = String(data.ProductName ?? data.name ?? "").trim();
        const category = String(data.ProductType ?? data.category ?? "").trim();
        const price = Number(data.Price ?? data.price);
        const quantity = Number(data.Quantity ?? data.quantity ?? 0);
        if (!code || !name || !category || !Number.isFinite(price) || price <= 0 || !Number.isInteger(quantity) || quantity < 0) {
          throw new Error("Thiếu mã, tên hoặc loại, hoặc giá/tồn kho không hợp lệ.");
        }
        const active = data.isActive ?? data.status ?? true;
        if (![true, false, "true", "false", ...statuses].includes(active)) throw new Error("Trạng thái không hợp lệ.");
        const product = await request("/products", "POST", productBody({
          code, name, category, price, quantity,
          unit: data.Unit ?? data.unit, image: data.PathImage ?? data.image,
          description: data.Description ?? data.description,
          categoryId: data.categoryId, roast: data.roastLevel ?? data.roast,
          flavors: data.flavorNotes ?? data.flavors, origin: data.origin,
          status: [false, "false", statuses[1]].includes(active) ? statuses[1] : statuses[0],
        }, "add"));
        valid.push(product);
      } catch (error) { errors.push(`Dòng ${line}: ${error.message}`); }
    }
    return { valid, errors, total: rows.length };
  }, (result) => { setReport(result); setPage(1); });

  const exportFile = (format) => mutation.run(async () => {
    const data = selected.length
      ? await Promise.all(selected.map((code) => request("/products/" + encodeURIComponent(code))))
      : await all("/products", params);
    exportProducts(data.map(fromProduct), format);
  });

  // PHÍM TẮT
  useEffect(() => {
    const onKey = (e) => {
      if (mutation.busy || e.target.isContentEditable) return;
      if (modal) {
        if (e.key === "Escape") setModal(null);
        return;
      }
      if (e.altKey && e.code === "KeyN") {
        e.preventDefault();
        add();
      } else if (e.altKey && e.code === "KeyE" && selected.length === 1) {
        e.preventDefault();
        open("edit")(products.find((p) => p.code === selected[0]));
      } else if (
        e.key === "Delete" &&
        !e.target.matches("input:not([type=checkbox]), select, textarea")
      ) {
        remove();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-5">
      <ApiStatus resource={resource} mutation={mutation} />
      <ApiStatus resource={choices} />
      {operation && <p role="status" className="rounded-lg bg-white p-3 text-sm">{operation}</p>}
      <fieldset disabled={mutation.busy} className="space-y-5">
      <ProductsHeader
        hidden={hidden}
        onToggleColumn={(key) => setHidden(toggle(hidden, key))}
        onImport={importFile}
        onExport={exportFile}
        onAdd={add}
      />

      <ProductFilters
        filters={filters}
        categories={choices.data?.types || []}
        canDelete={canDelete}
        onChange={(value) => {
          setFilters(value);
          setSelected([]);
          setPage(1);
        }}
        selectedCount={selected.length}
        onCopy={() => copy(selected)}
        onDelete={remove}
        report={report}
      />

      <ProductTable
        products={rows}
        hidden={hidden}
        selected={selected}
        onToggle={(code) => setSelected(toggle(selected, code))}
        onToggleAll={(allChecked) => {
          const codes = rows.map((p) => p.code);
          setSelected(
            allChecked
              ? selected.filter((c) => !codes.includes(c))
              : [...new Set([...selected, ...codes])],
          );
        }}
        onView={open("view")}
        onEdit={open("edit")}
        onCopy={copy}
        page={currentPage}
        totalPages={totalPages}
        total={resource.data?.meta.totalItems || 0}
        onPage={setPage}
      />

      {modal && (
        <ProductModal
          {...modal}
          codes={products.map((p) => p.code)}
          categories={choices.data?.categories || []}
          errorMessage={mutation.error}
          onSave={save}
          onClose={() => setModal(null)}
        />
      )}
      </fieldset>
    </div>
  );
}

export default Products;
