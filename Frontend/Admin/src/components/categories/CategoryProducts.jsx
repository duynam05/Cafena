import { ArrowRightLeft as ActionArrowRightLeft, FolderInput as ActionFolderInput } from "lucide-react";
import { useState } from "react";
import { treeOptions } from "../../data/categoriesData";

// Page truyền key theo danh mục, nên lựa chọn tự xóa khi đổi danh mục
function CategoryProducts({
  category,
  categories,
  products,
  onMove,
  onAssign,
}) {
  const [checked, setChecked] = useState([]);
  const [target, setTarget] = useState("");

  const toggle = (code) =>
    setChecked(
      checked.includes(code)
        ? checked.filter((c) => c !== code)
        : [...checked, code],
    );

  const move = async () => {
    if (await onMove(checked, target)) setChecked([]);
  };

  return (
    <aside className="h-fit space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">Sản phẩm trong danh mục</h2>
      <p className="text-slate-500">
        Đang chọn: <b className="text-slate-800">{category.name}</b>
      </p>
      <div className="max-h-72 space-y-2 overflow-y-auto">
        {products.map((p) => (
          <label
            key={p.code}
            className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
          >
            <input
              type="checkbox"
              checked={checked.includes(p.code)}
              onChange={() => toggle(p.code)}
            />
            <span className="flex-1">{p.name}</span>
            <span className="font-mono text-xs">{p.code}</span>
          </label>
        ))}
        {!products.length && (
          <p className="text-slate-500">Danh mục chưa có sản phẩm.</p>
        )}
      </div>
      <label className="block">
        Chuyển sang danh mục
        <select
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
        >
          <option value="">Chọn danh mục</option>
          {treeOptions(categories)
            .filter((o) => o.id !== category.id)
            .map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
        </select>
      </label>
      <div className="flex gap-2">
        <button
          onClick={move}
          disabled={!checked.length || !target}
          className="flex-1 rounded-lg bg-emerald-700 py-2.5 font-semibold text-white disabled:opacity-40"
         data-admin-action="" aria-label={"Chuyển danh mục"} title={"Chuyển danh mục"}><ActionArrowRightLeft size={18} aria-hidden="true" /></button>
        <button
          onClick={onAssign}
          className="rounded-lg border border-slate-200 px-4"
         data-admin-action="" aria-label={"Gán SP"} title={"Gán SP"}><ActionFolderInput size={18} aria-hidden="true" /></button>
      </div>
    </aside>
  );
}

export default CategoryProducts;
