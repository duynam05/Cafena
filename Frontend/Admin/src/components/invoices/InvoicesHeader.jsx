import { Plus } from "lucide-react";

function InvoicesHeader({ onCreate }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          BÁN HÀNG
        </p>

        <h1 className="text-2xl font-bold text-slate-800">Quản lý hóa đơn</h1>
      </div>

      <button
        onClick={onCreate}
        className="flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
      >
        <Plus size={17} />
        Tạo hóa đơn từ đơn hàng
      </button>
    </div>
  );
}

export default InvoicesHeader;
