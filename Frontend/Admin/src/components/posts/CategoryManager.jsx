import { Trash2 as ActionTrash2, Plus as ActionPlus, X as ActionX } from "lucide-react";
import { useState } from "react";

function CategoryManager({ categories, onAdd, onRename, onDelete, onClose }) {
  const [name, setName] = useState("");
  const box = "min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2";
  const taken = (value) => !value || categories.includes(value);

  const add = () => {
    if (taken(name.trim())) return;
    onAdd(name.trim());
    setName("");
  };
  const rename = (old, e) => {
    const value = e.target.value.trim();
    if (value !== old && !taken(value)) onRename(old, value);
    else e.target.value = old;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md space-y-3 rounded-xl bg-white p-6">
        <h2 className="text-lg font-bold">Danh mục bài viết</h2>
        {categories.map((c) => (
          <div key={c} className="flex gap-3">
            <input
              defaultValue={c}
              onBlur={(e) => rename(c, e)}
              className={box}
            />
            <button onClick={() => onDelete(c)} className="text-red-600" data-admin-action="" aria-label={"Xóa"} title={"Xóa"}><ActionTrash2 size={18} aria-hidden="true" /></button>
          </div>
        ))}
        <div className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên danh mục mới"
            className={box}
          />
          <button
            onClick={add}
            className="rounded-lg bg-emerald-700 px-4 font-semibold text-white"
           data-admin-action="" aria-label={"Thêm"} title={"Thêm"}><ActionPlus size={18} aria-hidden="true" /></button>
        </div>
        <div className="text-right">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Đóng"} title={"Đóng"}><ActionX size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}

export default CategoryManager;
