import { Plus as ActionPlus } from "lucide-react";


function CategoriesHeader({ onAdd }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-slate-500">SẢN PHẨM & KHO</p>
        <h1 className="text-2xl font-bold">Cây danh mục sản phẩm</h1>
      </div>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white"
       data-admin-action="" aria-label={"Thêm danh mục"} title={"Thêm danh mục"}><ActionPlus size={18} aria-hidden="true" /></button>
    </div>
  );
}

export default CategoriesHeader;
