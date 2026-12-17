import { createElement } from "react";
import { Pencil as ActionPencil, LockOpen as ActionLockOpen, Lock as ActionLock } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { money, totalSpent, getTier } from "../../data/customersData";

function CustomerDetail({ customer: c, can, onEdit, onToggleLock }) {
  const total = totalSpent(c);

  return (
    <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold">{c.name}</h2>
          <p className="text-slate-500">Hạng Thành viên {getTier(total)}</p>
        </div>
        <StatusBadge locked={c.locked} />
      </div>
      <div className="space-y-1">
        <p>Email: {c.email}</p>
        <p>Điện thoại: {c.phone}</p>
        <p>Địa chỉ mặc định: {c.address}</p>
        <p>
          Tổng chi tiêu: <b className="font-mono">{money(total)}</b>
        </p>
      </div>
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-semibold text-slate-500">
          LỊCH SỬ MUA HÀNG ({c.orders.length} đơn)
        </h3>
        <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto font-mono">
          {c.orders.map((o) => (
            <li key={o.code} className="flex justify-between gap-2">
              <span>
                {o.code}{" "}
                <span className="text-xs text-slate-400">{o.date}</span>
              </span>
              <span>{money(o.total)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2">
        {can("edit") && (
          <button
            onClick={onEdit}
            className="flex-1 rounded-lg bg-emerald-700 py-2.5 font-semibold text-white"
           data-admin-action="" aria-label={"Cập nhật hồ sơ"} title={"Cập nhật hồ sơ"}><ActionPencil size={18} aria-hidden="true" /></button>
        )}
        {can("lock") && (
          <button
            onClick={onToggleLock}
            className="rounded-lg bg-red-50 px-4 py-2.5 text-red-700"
           data-admin-action="" aria-label={c.locked ? "Mở khóa TK" : "Khóa TK"} title={c.locked ? "Mở khóa TK" : "Khóa TK"}>{createElement(c.locked ? ActionLockOpen : ActionLock, { size: 18, "aria-hidden": true })}</button>
        )}
      </div>
    </aside>
  );
}

export default CustomerDetail;
