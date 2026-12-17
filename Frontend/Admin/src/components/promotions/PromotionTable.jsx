import { createElement } from "react";
import { Pencil as ActionPencil, Play as ActionPlay, Pause as ActionPause, Trash2 as ActionTrash2 } from "lucide-react";
import { money, getStatus, statusStyles } from "../../data/promotionsData";

function PromotionTable({
  promotions,
  selectedId,
  can,
  onSelect,
  onEdit,
  onToggle,
  onDelete,
}) {
  // Chặn click nút làm chọn cả dòng
  const act = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-y border-slate-200 bg-slate-50 text-xs text-slate-500">
          <tr>
            {[
              "MÃ / CHƯƠNG TRÌNH",
              "MỨC GIẢM",
              "LƯỢT DÙNG",
              "TRẠNG THÁI",
              "THAO TÁC",
            ].map((h) => (
              <th key={h} className="px-5 py-3 last:text-right">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {promotions.map((p) => {
            const status = getStatus(p);
            return (
              <tr
                key={p.id}
                onClick={() => onSelect(p.id)}
                className={`cursor-pointer admin-hover ${p.id === selectedId ? "bg-emerald-50/50" : ""}`}
              >
                <td className="px-5 py-4">
                  <button className="font-mono font-semibold text-emerald-700">
                    {p.code}
                  </button>
                  <p>{p.name}</p>
                  <p className="text-xs text-slate-500">
                    Đơn tối thiểu {money(p.minOrder)} · {p.audience}
                  </p>
                </td>
                <td className="px-5 py-4">
                  {p.type === "percent"
                    ? `Giảm ${p.value}%${p.maxDiscount ? ` (tối đa ${money(p.maxDiscount)})` : ""}`
                    : p.type === "shipping" ? "Miễn phí vận chuyển" : `Giảm ${money(p.value)}`}
                </td>
                <td className="px-5 py-4 font-mono">
                  {p.used} / {p.limit || '∞'}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
                  >
                    {status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right">
                  <div className="flex justify-end gap-3">
                    {can("edit") && (
                      <button onClick={act(() => onEdit(p))} data-admin-action="" aria-label={"Sửa"} title={"Sửa"}><ActionPencil size={18} aria-hidden="true" /></button>
                    )}
                    {can("toggle") && status !== "Hết hạn" && (
                      <button
                        className="text-amber-700"
                        onClick={act(() => onToggle(p.id))}
                       data-admin-action="" aria-label={p.paused ? "Bật" : "Tạm dừng"} title={p.paused ? "Bật" : "Tạm dừng"}>{createElement(p.paused ? ActionPlay : ActionPause, { size: 18, "aria-hidden": true })}</button>
                    )}
                    {can("delete") && (p.paused || status === "Hết hạn") && (
                      <button
                        className="text-red-600"
                        onClick={act(() => onDelete(p))}
                       data-admin-action="" aria-label={"Xóa"} title={"Xóa"}><ActionTrash2 size={18} aria-hidden="true" /></button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!promotions.length && (
        <p className="p-8 text-center text-slate-500">
          Không có mã phù hợp. Thử đổi từ khóa hoặc bộ lọc.
        </p>
      )}
    </div>
  );
}

export default PromotionTable;
