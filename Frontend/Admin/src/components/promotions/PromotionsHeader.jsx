import { Plus } from "lucide-react";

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
          className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white hover:bg-emerald-800"
        >
          <Plus size={16} /> Tạo khuyến mãi mới
        </button>
      )}
    </div>
  );
}

export default PromotionsHeader;
