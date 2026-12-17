import { Copy as ActionCopy, Trash2 as ActionTrash2 } from "lucide-react";
import { statuses } from "../../data/productsData";

function ProductFilters({
  filters,
  categories,
  canDelete,
  onChange,
  selectedCount,
  onCopy,
  onDelete,
  report,
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap gap-3">
        <input
          className={`${box} min-w-[220px] flex-1`}
          placeholder="Tìm theo mã SP, tên, mô tả, loại..."
          value={filters.search}
          onChange={set("search")}
        />
        <select
          className={box}
          value={filters.category}
          onChange={set("category")}
        >
          <option value="all">Loại: Tất cả</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className={box} value={filters.status} onChange={set("status")}>
          <option value="all">Trạng thái: Tất cả</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {selectedCount > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-emerald-700">
            Đã chọn {selectedCount} sản phẩm:
          </span>
          <button onClick={onCopy} className={box} data-admin-action="" aria-label={"Sao chép hàng loạt"} title={"Sao chép hàng loạt"}><ActionCopy size={18} aria-hidden="true" /></button>
          {canDelete && <button
            onClick={onDelete}
            className="rounded-lg bg-red-50 px-3 py-2 text-red-700"
           data-admin-action="" aria-label={"Xóa / Ngừng kinh doanh"} title={"Xóa / Ngừng kinh doanh"}><ActionTrash2 size={18} aria-hidden="true" /></button>}
        </div>
      )}
      {report && (
        <div className="max-h-32 overflow-y-auto text-amber-700">
          <p>
            Nhập file: {report.valid.length} dòng thành công,{" "}
            {report.errors.length} lỗi trên {report.total} dòng.
          </p>
          {report.errors.map((e) => (
            <p key={e} className="text-red-600">
              {e}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductFilters;
