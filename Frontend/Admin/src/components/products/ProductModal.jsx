import { X as ActionX, Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { statuses } from "../../data/productsData";

const titles = {
  add: "Thêm sản phẩm",
  edit: "Sửa sản phẩm",
  view: "Chi tiết sản phẩm",
};

function ProductModal({ mode, product, codes, categories, errorMessage, onSave, onClose }) {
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
    if (!form.name.trim() || !form.category.trim())
      return setError("Vui lòng nhập tên và loại sản phẩm.");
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
            <input {...bind("code")} disabled={mode !== "add"} placeholder="Tự sinh nếu để trống" />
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
            <input {...bind("category")} required />
          </label>
          <label className="block">Danh mục
            <select {...bind("categoryId")}>
              <option value="">Chưa phân loại</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          {[
            ["image", "Đường dẫn ảnh"], ["unit", "Đơn vị"], ["roast", "Độ rang"],
            ["flavors", "Hương vị"], ["origin", "Nguồn gốc"],
          ].map(([key, label]) => <label key={key} className="block">{label}<input {...bind(key)} /></label>)}
          <label className="block">Tồn kho
            <input {...bind("quantity")} type="number" min="0" step="1" disabled={mode !== "add"} />
          </label>
          {mode !== "add" && <p className="text-sm text-slate-500">
            Tạo {new Date(product.created).toLocaleString("vi-VN")} · Cập nhật {new Date(product.updated).toLocaleString("vi-VN")}
          </p>}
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
        {(error || errorMessage) && <p role="alert" className="mt-3 text-red-600">{error || errorMessage}</p>}
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Đóng"} title={"Đóng"}><ActionX size={18} aria-hidden="true" /></button>
          {mode !== "view" && (
            <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white" data-admin-action="" aria-label={"Lưu"} title={"Lưu"}><ActionSave size={18} aria-hidden="true" /></button>
          )}
        </div>
      </form>
    </div>
  );
}

export default ProductModal;
