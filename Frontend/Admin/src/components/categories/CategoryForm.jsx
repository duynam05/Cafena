import { X as ActionX, Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { subtreeIds, treeOptions } from "../../data/categoriesData";

function CategoryForm({ category, categories, onSave, onClose, errorMessage }) {
  const [form, setForm] = useState(category);
  const [error, setError] = useState("");
  const box = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2";
  // Không cho chọn chính nó hoặc danh mục con làm cha
  const blocked = form.id ? subtreeIds(categories, form.id) : [];

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const duplicated = categories.some(
      (c) =>
        c.id !== form.id &&
        c.parentId === form.parentId &&
        c.name.toLowerCase() === name.toLowerCase(),
    );
    if (!name || duplicated)
      return setError("Tên đang trống hoặc đã có trong cùng danh mục cha.");
    onSave({ ...form, name });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md space-y-3 rounded-xl bg-white p-6"
      >
        <h2 className="text-lg font-bold">
          {form.id ? "Sửa danh mục" : "Thêm danh mục"}
        </h2>
        <label className="block">
          Tên danh mục
          <input
            autoFocus
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={box}
          />
        </label>
        <label className="block">
          Danh mục cha
          <select
            value={form.parentId ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                parentId: e.target.value ? e.target.value : null,
              })
            }
            className={box}
          >
            <option value="">Không có (danh mục gốc)</option>
            {treeOptions(categories)
              .filter((o) => !blocked.includes(o.id))
              .map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
          </select>
        </label>
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={form.visible}
            onChange={(e) => setForm({ ...form, visible: e.target.checked })}
          />{" "}
          Hiển thị
        </label>
        {(error || errorMessage) && <p className="text-red-600">{error || errorMessage}</p>}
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

export default CategoryForm;
