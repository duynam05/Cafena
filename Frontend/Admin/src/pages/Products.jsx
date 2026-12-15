import { useEffect, useState } from "react";
import ProductsHeader from "../components/products/ProductsHeader";
import ProductFilters from "../components/products/ProductFilters";
import ProductTable from "../components/products/ProductTable";
import ProductModal from "../components/products/ProductModal";
import {
  initialProducts,
  categories,
  statuses,
  nextCode,
  PAGE_SIZE,
} from "../data/productsData";
import { readRows, validateRows, exportProducts } from "../utils/productsIO";

const toggle = (list, item) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

function Products() {
  const [products, setProducts] = useState(initialProducts);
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

  // LỌC VÀ PHÂN TRANG
  const keyword = filters.search.trim().toLowerCase();
  const filtered = products.filter(
    (p) =>
      `${p.code} ${p.name} ${p.description} ${p.category}`
        .toLowerCase()
        .includes(keyword) &&
      (filters.category === "all" || p.category === filters.category) &&
      (filters.status === "all" || p.status === filters.status),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // THÊM, SỬA, SAO CHÉP, XÓA
  const add = () =>
    setModal({
      mode: "add",
      product: {
        code: nextCode(products),
        name: "",
        description: "",
        category: categories[0],
        price: "",
        status: statuses[0],
        hasOrders: false,
      },
    });
  const open = (mode) => (product) => setModal({ mode, product });

  const save = (data) => {
    setProducts(
      modal.mode === "add"
        ? [data, ...products]
        : products.map((p) => (p.code === data.code ? data : p)),
    );
    if (modal.mode === "add") setPage(1);
    setModal(null);
  };

  const copy = (codes) => {
    let list = products;
    codes.forEach((code) => {
      const source = list.find((p) => p.code === code);
      list = [
        {
          ...source,
          code: nextCode(list),
          name: `${source.name} (bản sao)`,
          hasOrders: false,
        },
        ...list,
      ];
    });
    setProducts(list);
    setSelected([]);
    setPage(1);
  };

  const remove = () => {
    if (!selected.length) return;
    const stopped = products.filter(
      (p) => selected.includes(p.code) && p.hasOrders,
    ).length;
    if (
      !window.confirm(
        `Xóa ${selected.length - stopped} sản phẩm, ngừng kinh doanh ${stopped} sản phẩm đã có giao dịch?`,
      )
    )
      return;
    setProducts(
      products
        .filter((p) => !selected.includes(p.code) || p.hasOrders)
        .map((p) =>
          selected.includes(p.code) ? { ...p, status: statuses[1] } : p,
        ),
    );
    setSelected([]);
  };

  // NHẬP, XUẤT FILE
  const importFile = async (file) => {
    try {
      const result = validateRows(await readRows(file), products);
      setProducts((list) => [...result.valid, ...list]);
      setReport(result);
      setPage(1);
    } catch (error) {
      setReport({ valid: [], errors: [error.message], total: 0 });
    }
  };
  const exportFile = (format) =>
    exportProducts(
      selected.length
        ? products.filter((p) => selected.includes(p.code))
        : filtered,
      format,
    );

  // PHÍM TẮT
  useEffect(() => {
    const onKey = (e) => {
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
      <ProductsHeader
        hidden={hidden}
        onToggleColumn={(key) => setHidden(toggle(hidden, key))}
        onImport={importFile}
        onExport={exportFile}
        onAdd={add}
      />

      <ProductFilters
        filters={filters}
        onChange={(value) => {
          setFilters(value);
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
        total={filtered.length}
        onPage={setPage}
      />

      {modal && (
        <ProductModal
          {...modal}
          codes={products.map((p) => p.code)}
          onSave={save}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

export default Products;
