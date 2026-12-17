import { Plus as ActionPlus } from "lucide-react";


function PromotionsHeader({ canCreate, onCreate }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs font-semibold text-slate-500">BÁN HÀNG</p>
        <h1 className="mt-1 text-2xl font-bold">
          Chương trình khuyến mãi & Mã giảm giá
        </h1>
      </div>
      {canCreate && (
        <button
          onClick={onCreate}
          className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white admin-hover"
         data-admin-action="" aria-label={"Tạo khuyến mãi mới"} title={"Tạo khuyến mãi mới"}><ActionPlus size={18} aria-hidden="true" /></button>
      )}
    </div>
  );
}

export default PromotionsHeader;
