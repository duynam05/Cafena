import { X as ActionX, Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { roles } from "../../data/staffData";

function StaffForm({ staff, others, roleLocked, errorMessage, onSave, onClose }) {
  const [form, setForm] = useState(staff);
  const [error, setError] = useState("");
  const box =
    "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 disabled:bg-slate-50";

  const submit = (e) => {
    e.preventDefault();
    const data = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
    };
    if (!data.name) return setError("Vui lòng nhập họ tên.");
    if (!/^\S+@\S+\.\S+$/.test(data.email))
      return setError("Email không hợp lệ.");
    if (others.some((s) => s.email === data.email))
      return setError("Email đã được dùng cho nhân viên khác.");
    onSave(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md space-y-3 rounded-xl bg-white p-6"
      >
        <h2 className="text-lg font-bold">
          {staff.id ? "Sửa nhân viên" : "Thêm nhân viên"}
        </h2>
        <label className="block">
          Họ tên
          <input
            autoFocus
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={box}
          />
        </label>
        <label className="block">
          Email
          <input
            value={form.email}
            readOnly={Boolean(staff.id)}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={box}
          />
        </label>
        <label className="block">
          Vai trò
          <select
            value={form.role}
            disabled={roleLocked}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className={box}
          >
            {Object.entries(roles).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {roleLocked && (
          <p className="text-xs text-slate-500">
            Không thể đổi vai trò của tài khoản đang đăng nhập hoặc Admin hoạt động duy nhất.
          </p>
        )}
        {(error || errorMessage) && <p role="alert" className="text-red-600">{error || errorMessage}</p>}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Hủy"} title={"Hủy"}><ActionX size={18} aria-hidden="true" /></button>
          <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white" data-admin-action="" aria-label={"Lưu"} title={"Lưu"}><ActionSave size={18} aria-hidden="true" /></button>
        </div>
      </form>
    </div>
  );
}

export default StaffForm;
