import { Eye as ActionEye, Pencil as ActionPencil, EyeOff as ActionEyeOff, Send as ActionSend, Trash2 as ActionTrash2 } from "lucide-react";
import { statusLabels, statusStyles } from "../../data/postsData";

function PostTable({
  posts,
  categories,
  filters,
  onFilter,
  onPreview,
  onEdit,
  onUpdate,
  onDelete,
  page,
  totalPages,
  onPage,
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";
  const set = (key) => (e) => onFilter({ ...filters, [key]: e.target.value });

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-3 p-5">
        <input
          value={filters.search}
          onChange={set("search")}
          placeholder="Tìm tiêu đề bài viết..."
          className={`${box} min-w-[200px] flex-1`}
        />
        <select
          value={filters.category}
          onChange={set("category")}
          className={box}
        >
          <option value="all">Danh mục: Tất cả</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={filters.status} onChange={set("status")} className={box}>
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[
                "BÀI VIẾT",
                "DANH MỤC",
                "NỔI BẬT",
                "TRẠNG THÁI",
                "THAO TÁC",
              ].map((t) => (
                <th key={t} className="p-4 last:text-right">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {posts.map((p) => (
              <tr key={p.id}>
                <td className="p-4">
                  {p.title}
                  <p className="text-xs text-slate-500">
                    Cập nhật: {p.updatedAt}
                    {p.coverName && ` · Ảnh bìa: ${p.coverName}`}
                  </p>
                </td>
                <td className="p-4">{p.category}</td>
                <td className="whitespace-nowrap p-4">
                  <button
                    onClick={() => onUpdate(p.id, { featured: !p.featured })}
                    className={p.featured ? "text-amber-700" : "text-slate-400"}
                  >
                    {p.featured ? "★ Nổi bật" : "☆"}
                  </button>
                </td>
                <td className="p-4">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${statusStyles[p.status]}`}
                  >
                    {statusLabels[p.status]}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-3 whitespace-nowrap">
                    <button
                      onClick={() => onPreview(p)}
                      className="text-blue-600"
                     data-admin-action="" aria-label={"Xem trước"} title={"Xem trước"}><ActionEye size={18} aria-hidden="true" /></button>
                    <button onClick={() => onEdit(p)} data-admin-action="" aria-label={"Sửa"} title={"Sửa"}><ActionPencil size={18} aria-hidden="true" /></button>
                    {p.status === "published" ? (
                      <button
                        onClick={() => onUpdate(p.id, { status: "hidden" })}
                        className="text-slate-500"
                       data-admin-action="" aria-label={"Ẩn"} title={"Ẩn"}><ActionEyeOff size={18} aria-hidden="true" /></button>
                    ) : (
                      <>
                        <button
                          onClick={() =>
                            onUpdate(p.id, { status: "published" })
                          }
                          className="text-emerald-700"
                         data-admin-action="" aria-label={"Xuất bản"} title={"Xuất bản"}><ActionSend size={18} aria-hidden="true" /></button>
                        <button
                          onClick={() => onDelete(p)}
                          className="text-red-600"
                         data-admin-action="" aria-label={"Xóa"} title={"Xóa"}><ActionTrash2 size={18} aria-hidden="true" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!posts.length && (
        <p className="p-8 text-center text-slate-500">
          Không có bài viết phù hợp.
        </p>
      )}
      <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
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
    </section>
  );
}

export default PostTable;
