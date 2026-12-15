import { useState } from "react";
import CategoriesHeader from "../components/categories/CategoriesHeader";
import CategoryTree from "../components/categories/CategoryTree";
import CategoryProducts from "../components/categories/CategoryProducts";
import CategoryForm from "../components/categories/CategoryForm";
import AssignModal from "../components/categories/AssignModal";
import {
  initialCategories,
  initialCategoryProducts,
  subtreeIds,
  PAGE_SIZE,
} from "../data/categoriesData";

function Categories() {
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialCategoryProducts);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(initialCategories[0].id);
  const [editing, setEditing] = useState(null); // danh mục đang thêm / sửa
  const [assigning, setAssigning] = useState(false);

  // TÌM KIẾM, LỌC, PHÂN TRANG
  const keyword = search.trim().toLowerCase();
  const matches = (c) =>
    c.name.toLowerCase().includes(keyword) &&
    (status === "all" || (status === "visible") === c.visible);
  const filtered = categories.filter(
    (root) =>
      root.parentId === null &&
      subtreeIds(categories, root.id).some((id) =>
        matches(categories.find((c) => c.id === id)),
      ),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const roots = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const selected = categories.find((c) => c.id === selectedId) || categories[0];
  const ids = selected ? subtreeIds(categories, selected.id) : [];

  // THÊM, SỬA, ẨN/HIỆN, XÓA
  const save = (data) => {
    if (data.id) {
      setCategories(categories.map((c) => (c.id === data.id ? data : c)));
    } else {
      const id = Date.now();
      setCategories([{ ...data, id }, ...categories]);
      setSelectedId(id);
      setPage(1);
    }
    setEditing(null);
  };

  const toggleVisible = (category) => {
    const affected = subtreeIds(categories, category.id); // áp dụng cho cả danh mục con
    setCategories(
      categories.map((c) =>
        affected.includes(c.id) ? { ...c, visible: !category.visible } : c,
      ),
    );
  };

  const remove = ({ id, name }) => {
    if (
      categories.some((c) => c.parentId === id) ||
      products.some((p) => p.categoryId === id)
    ) {
      return window.alert(
        "Hãy chuyển danh mục con và sản phẩm đi trước khi xóa.",
      );
    }
    if (window.confirm(`Xóa danh mục "${name}"?`))
      setCategories(categories.filter((c) => c.id !== id));
  };

  // GÁN, CHUYỂN SẢN PHẨM
  const move = (codes, categoryId) =>
    setProducts(
      products.map((p) => (codes.includes(p.code) ? { ...p, categoryId } : p)),
    );

  return (
    <div className="space-y-5">
      <CategoriesHeader
        onAdd={() => setEditing({ name: "", parentId: null, visible: true })}
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <CategoryTree
          roots={roots}
          categories={categories}
          products={products}
          selectedId={selected?.id}
          expandAll={keyword !== "" || status !== "all"}
          search={search}
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          status={status}
          onStatus={(value) => {
            setStatus(value);
            setPage(1);
          }}
          page={currentPage}
          totalPages={totalPages}
          total={filtered.length}
          onPage={setPage}
          onSelect={setSelectedId}
          onEdit={setEditing}
          onToggle={toggleVisible}
          onDelete={remove}
        />

        {selected && (
          <CategoryProducts
            key={selected.id}
            category={selected}
            categories={categories}
            products={products.filter((p) => ids.includes(p.categoryId))}
            onMove={move}
            onAssign={() => setAssigning(true)}
          />
        )}
      </div>

      {editing && (
        <CategoryForm
          category={editing}
          categories={categories}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}

      {assigning && (
        <AssignModal
          products={products.filter((p) => !ids.includes(p.categoryId))}
          onClose={() => setAssigning(false)}
          onSave={(codes) => {
            move(codes, selected.id);
            setAssigning(false);
          }}
        />
      )}
    </div>
  );
}

export default Categories;
