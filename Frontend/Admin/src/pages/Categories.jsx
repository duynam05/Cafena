import { all, request, query, session, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";
import { useState } from "react";
import CategoriesHeader from "../components/categories/CategoriesHeader";
import CategoryTree from "../components/categories/CategoryTree";
import CategoryProducts from "../components/categories/CategoryProducts";
import CategoryForm from "../components/categories/CategoryForm";
import AssignModal from "../components/categories/AssignModal";
import { subtreeIds, PAGE_SIZE } from "../data/categoriesData";

const toCategory = (c) => ({ ...c, visible: c.isActive });

function Categories() {
  const resource = useResource(async () => {
    const [catalog, products] = await Promise.all([all("/categories"), all("/products")]);
    return { categories: catalog.map(toCategory), products: products.map((p) => ({
      code: p.ProductID, name: p.ProductName, categoryId: p.categoryId,
    })) };
  });
  const mutation = useMutation(resource.reload);
  const { categories = [], products = [] } = resource.data || {};
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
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

  const canDelete = session()?.user.role === "ADMIN";
  const save = (data) => mutation.run(() => request(
    data.id ? "/categories/" + data.id : "/categories", data.id ? "PATCH" : "POST",
    { name: data.name, parentId: data.parentId, isActive: data.visible },
  ), (saved) => { setSelectedId(saved.id); setEditing(null); });

  const toggleVisible = (category) => mutation.run(() => request(
    query("/categories/" + category.id + "/status", { isActive: !category.visible }), "PATCH",
  ));

  const remove = ({ id, name }) => {
    if (canDelete && window.confirm(`Xóa danh mục "${name}"?`)) {
      mutation.run(() => request("/categories/" + id, "DELETE"));
    }
  };

  const move = (codes, categoryId) => mutation.run(async () => {
    for (const code of codes) {
      await request("/products/" + encodeURIComponent(code), "PATCH", { categoryId });
    }
  }, () => setAssigning(false));

  return (
    <div className="space-y-5">
      <ApiStatus resource={resource} mutation={mutation} />
      <fieldset disabled={mutation.busy} className="space-y-5">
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
          onDelete={canDelete ? remove : undefined}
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
          errorMessage={mutation.error}
          onClose={() => setEditing(null)}
        />
      )}

      {assigning && selected && (
        <AssignModal
          products={products.filter((p) => !ids.includes(p.categoryId))}
          onClose={() => setAssigning(false)}
          errorMessage={mutation.error}
          onSave={(codes) => {
            move(codes, selected.id);
          }}
        />
      )}
      </fieldset>
    </div>
  );
}

export default Categories;
