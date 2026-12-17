import { createElement } from "react";
import { Pencil as ActionPencil, UserX as ActionUserX, UserCheck as ActionUserCheck } from "lucide-react";
import { roles, roleStyles } from "../../data/staffData";

function StaffTable({
  staff,
  selectedId,
  filters,
  onFilter,
  onSelect,
  onEdit,
  onToggleActive,
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";
  const set = (key) => (e) => onFilter({ ...filters, [key]: e.target.value });
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <section className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-3 p-5">
        <input
          value={filters.search}
          onChange={set("search")}
          placeholder="Tìm nhân viên..."
          className={`${box} min-w-[160px] flex-1`}
        />
        <select value={filters.role} onChange={set("role")} className={box}>
          <option value="all">Vai trò: Tất cả</option>
          {Object.entries(roles).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select value={filters.status} onChange={set("status")} className={box}>
          <option value="all">Mọi trạng thái</option>
          <option value="active">Hoạt động</option>
          <option value="inactive">Đã vô hiệu hóa</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {["NHÂN VIÊN", "VAI TRÒ", "TRẠNG THÁI", "THAO TÁC"].map((t) => (
                <th key={t} className="p-4 last:text-right">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {staff.map((s) => (
              <tr
                key={s.id}
                onClick={() => onSelect(s.id)}
                className={`cursor-pointer ${s.id === selectedId ? "bg-emerald-50" : "admin-hover"}`}
              >
                <td className="p-4">
                  {s.name}
                  <p className="text-xs text-slate-500">{s.email}</p>
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${roleStyles[s.role]}`}
                  >
                    {roles[s.role]}
                  </span>
                </td>
                <td className="p-4">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${s.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                  >
                    {s.active ? "Hoạt động" : "Đã vô hiệu hóa"}
                  </span>
                </td>
                <td className="whitespace-nowrap p-4 text-right">
                  <button onClick={stop(() => onEdit(s))} data-admin-action="" aria-label={"Sửa"} title={"Sửa"}><ActionPencil size={18} aria-hidden="true" /></button>
                  <button
                    onClick={stop(() => onToggleActive(s))}
                    className={`ml-3 ${s.active ? "text-red-600" : "text-emerald-700"}`}
                   data-admin-action="" aria-label={s.active ? "Vô hiệu hóa" : "Kích hoạt lại"} title={s.active ? "Vô hiệu hóa" : "Kích hoạt lại"}>{createElement(s.active ? ActionUserX : ActionUserCheck, { size: 18, "aria-hidden": true })}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!staff.length && (
        <p className="p-8 text-center text-slate-500">
          Không tìm thấy nhân viên phù hợp.
        </p>
      )}
    </section>
  );
}

export default StaffTable;
