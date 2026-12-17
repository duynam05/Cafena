import { createElement } from "react";
import { Pencil as ActionPencil, EyeOff as ActionEyeOff, Eye as ActionEye, Trash2 as ActionTrash2 } from "lucide-react";
import { Folder, FolderOpen } from "lucide-react";
import { subtreeIds, PAGE_SIZE } from "../../data/categoriesData";

function Node({ node, tree }) {
  const {
    categories,
    products,
    selectedId,
    expandAll,
    onSelect,
    onEdit,
    onToggle,
    onDelete,
  } = tree;
  const ids = subtreeIds(categories, node.id);
  const children = categories.filter((c) => c.parentId === node.id);
  const open = expandAll || ids.includes(selectedId);
  const Icon = open ? FolderOpen : Folder;

  return (
    <div>
      <div
        className={`category-node flex flex-wrap items-center gap-3 rounded-lg border border-transparent p-3 transition-colors ${
          node.id === selectedId ? "category-node-selected" : ""
        }`}
      >
        <button
          onClick={() => onSelect(node.id)}
          className="flex flex-1 items-center gap-2 text-left"
        >
          <Icon size={18} className="category-node-icon text-emerald-700" />
          {node.name}
          <span className="category-node-count rounded-full bg-slate-100 px-2 text-xs font-semibold">
            {products.filter((p) => ids.includes(p.categoryId)).length} SP
          </span>
        </button>
        <span className={node.visible ? "text-emerald-700" : "text-slate-400"}>
          {node.visible ? "Đang hiện" : "Đang ẩn"}
        </span>
        <button onClick={() => onEdit(node)} data-admin-action="" aria-label={node.parentId ? "Sửa / Đổi cha" : "Sửa"} title={node.parentId ? "Sửa / Đổi cha" : "Sửa"}><ActionPencil size={18} aria-hidden="true" /></button>
        <button onClick={() => onToggle(node)} data-admin-action="" aria-label={node.visible ? "Ẩn" : "Hiện"} title={node.visible ? "Ẩn" : "Hiện"}>{createElement(node.visible ? ActionEyeOff : ActionEye, { size: 18, "aria-hidden": true })}</button>
        {onDelete && <button onClick={() => onDelete(node)} className="text-red-600" data-admin-action="" aria-label={"Xóa"} title={"Xóa"}><ActionTrash2 size={18} aria-hidden="true" /></button>}
      </div>
      {open && children.length > 0 && (
        <div className="ml-5 border-l border-slate-200 pl-3">
          {children.map((c) => (
            <Node key={c.id} node={c} tree={tree} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryTree({
  roots,
  search,
  onSearch,
  status,
  onStatus,
  page,
  totalPages,
  total,
  onPage,
  ...tree
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";

  return (
    <section className="h-fit space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Tìm danh mục..."
          className={`${box} min-w-0 flex-1`}
        />
        <select
          value={status}
          onChange={(e) => onStatus(e.target.value)}
          className={box}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="visible">Đang hiện</option>
          <option value="hidden">Đang ẩn</option>
        </select>
      </div>
      {roots.map((c) => (
        <div key={c.id} className="rounded-xl border border-slate-200 p-1">
          <Node node={c} tree={tree} />
        </div>
      ))}
      {!total && (
        <p className="p-6 text-center text-slate-500">
          Không tìm thấy danh mục phù hợp.
        </p>
      )}
      <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-slate-500">
        <p>
          Hiển thị {total ? (page - 1) * PAGE_SIZE + 1 : 0}–
          {Math.min(page * PAGE_SIZE, total)} trên {total} danh mục gốc
        </p>
        <div className="flex gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => onPage(n)}
              className={`h-8 w-8 rounded-lg border ${n === page ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200"}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoryTree;
