import { X as ActionX, Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { audiences } from "../../data/promotionsData";

const empty = {
  code: "",
  name: "",
  type: "percent",
  value: 10,
  maxDiscount: 0,
  minOrder: 0,
  start: "",
  end: "",
  audience: audiences[0],
  limit: 100,
  perCustomer: 1,
};

function PromotionForm({ initial, existingCodes, onSave, onClose, errorMessage }) {
  const [form, setForm] = useState(initial || empty);
  const [error, setError] = useState("");
  const box = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2";

  const field = (key, label, type = "text") => (
    <label className="block">
      {label}
      <input
        required
        type={type}
        min={type === "number" ? 0 : undefined}
        className={box}
        value={form[key]}
        onChange={(e) =>
          setForm({
            ...form,
            [key]: type === "number" && e.target.value !== "" ? Number(e.target.value) : e.target.value,
          })
        }
      />
    </label>
  );

  const select = (key, label, options) => (
    <label className="block">
      {label}
      <select
        className={box}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      >
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  const submit = (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code || existingCodes.includes(code))
      return setError("Mã đang trống hoặc đã tồn tại.");
    if (form.value <= 0 || (form.type === "percent" && form.value > 100))
      return setError("Mức giảm không hợp lệ.");
    if (form.end && form.start && form.end <= form.start)
      return setError("Ngày kết thúc phải sau ngày bắt đầu.");
    if ((form.limit !== "" && form.limit < 1) || form.perCustomer < 1)
      return setError("Giới hạn phải từ 1 trở lên.");
    onSave({ ...form, code });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={submit}
        className="max-h-full w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6"
      >
        <h2 className="mb-4 text-lg font-bold">
          {initial ? "Sửa khuyến mãi" : "Tạo khuyến mãi mới"}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {field("code", "Mã giảm giá")}
          {field("name", "Tên chương trình")}
          {select("type", "Loại giảm", [
            ["percent", "Theo phần trăm"],
            ["fixed", "Số tiền cố định"],
            ["shipping", "Miễn phí vận chuyển"],
          ])}
          {field(
            "value",
            form.type === "percent" ? "Mức giảm (%)" : "Mức giảm (đ)",
            "number",
          )}
          {form.type === "percent" &&
            field(
              "maxDiscount",
              "Giảm tối đa (đ, 0 = không giới hạn)",
              "number",
            )}
          {field("minOrder", "Đơn tối thiểu (đ)", "number")}
          {field("start", "Ngày bắt đầu", "date")}
          {field("end", "Ngày kết thúc", "date")}
          {select(
            "audience",
            "Đối tượng",
            audiences.filter((a, index) => index < 2 || a === initial?.audience).map((a) => [a, a]),
          )}
          {field("limit", "Tổng lượt dùng", "number")}
          {field("perCustomer", "Lượt / khách", "number")}
        </div>
        {(error || errorMessage) && <p role="alert" className="mt-3 text-red-600">{error || errorMessage}</p>}
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Hủy"} title={"Hủy"}><ActionX size={18} aria-hidden="true" /></button>
          <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white" data-admin-action="" aria-label={"Lưu khuyến mãi"} title={"Lưu khuyến mãi"}><ActionSave size={18} aria-hidden="true" /></button>
        </div>
      </form>
    </div>
  );
}

export default PromotionForm;
