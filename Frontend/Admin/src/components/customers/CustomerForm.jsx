import { useState } from "react";

const fields = [
  ["name", "Họ tên"],
  ["email", "Email"],
  ["phone", "Số điện thoại"],
  ["address", "Địa chỉ mặc định"],
];

function CustomerForm({ customer, others, onSave, onClose }) {
  const [form, setForm] = useState(customer);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const data = { ...form };
    fields.forEach(([key]) => {
      data[key] = data[key].trim();
    });
    if (fields.some(([key]) => !data[key]))
      return setError("Vui lòng nhập đủ thông tin.");
    if (!/^\S+@\S+\.\S+$/.test(data.email))
      return setError("Email không hợp lệ.");
    if (!/^0\d{9}$/.test(data.phone))
      return setError("Số điện thoại gồm 10 số, bắt đầu bằng 0.");
    if (others.some((c) => c.email === data.email || c.phone === data.phone))
      return setError("Email hoặc số điện thoại đã được dùng.");
    onSave(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md space-y-3 rounded-xl bg-white p-6"
      >
        <h2 className="text-lg font-bold">Cập nhật hồ sơ</h2>
        {fields.map(([key, label]) => (
          <label key={key} className="block">
            {label}
            <input
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
        ))}
        {error && <p className="text-red-600">{error}</p>}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
          >
            Hủy
          </button>
          <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">
            Lưu
          </button>
        </div>
      </form>
    </div>
  );
}

export default CustomerForm;
