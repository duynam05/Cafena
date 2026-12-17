import { ArrowUpFromLine as ActionArrowUpFromLine, ArrowDownToLineIcon as ActionArrowDownToLineIcon } from "lucide-react";
function InventoryHeader({ onPick }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-slate-500">SẢN PHẨM & KHO</p>
        <h1 className="text-2xl font-bold">Quản lý kho hàng</h1>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onPick("out")}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5"
         data-admin-action="" aria-label={"Xuất kho"} title={"Xuất kho"}><ActionArrowUpFromLine size={18} aria-hidden="true" /></button>
        <button
          onClick={() => onPick("in")}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white"
         data-admin-action="" aria-label={"Nhập kho mới"} title={"Nhập kho mới"}><ActionArrowDownToLineIcon size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export default InventoryHeader;
