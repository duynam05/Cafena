import { useState } from "react";
import { categories, statuses } from "../../data/productsData";

const titles = {
  add: "Thêm sản phẩm",
  edit: "Sửa sản phẩm",
  view: "Chi tiết sản phẩm",
};

function ProductModal({ mode, product, codes, onSave, onClose }) {
  const [form, setForm] = useState(product);
  const [error, setError] = useState("");
  const box =
    "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 disabled:bg-slate-50";
  const bind = (key) => ({
    className: box,
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code || !form.name.trim())
      return setError("Vui lòng nhập mã và tên sản phẩm.");
    if (mode === "add" && codes.includes(code))
      return setError("Mã sản phẩm đã tồn tại.");
    if (!(Number(form.price) > 0)) return setError("Giá bán phải lớn hơn 0.");
    onSave({
      ...form,
      code,
      name: form.name.trim(),
      price: Number(form.price),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={submit}
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6"
      >
        <h2 className="mb-4 text-lg font-bold">{titles[mode]}</h2>
        <fieldset disabled={mode === "view"} className="space-y-3">
          <label className="block">
            Mã SP
            <input {...bind("code")} disabled={mode !== "add"} />
          </label>
          <label className="block">
            Tên sản phẩm
            <input {...bind("name")} autoFocus />
          </label>
          <label className="block">
            Mô tả
            <textarea {...bind("description")} />
          </label>
          <label className="block">
            Loại
            <select {...bind("category")}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            Giá bán (đ)
            <input type="number" min="0" {...bind("price")} />
          </label>
          <label className="block">
            Trạng thái
            <select {...bind("status")}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </fieldset>
        {error && <p className="mt-3 text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
          >
            Đóng
          </button>
          {mode !== "view" && (
            <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">
              Lưu
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ProductModal;
