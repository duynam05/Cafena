import { Receipt as ActionReceipt } from "lucide-react";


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
        className="flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm admin-hover"
       data-admin-action="" aria-label={"Tạo hóa đơn từ đơn hàng"} title={"Tạo hóa đơn từ đơn hàng"}><ActionReceipt size={18} aria-hidden="true" /></button>
    </div>
  );
}

export default InvoicesHeader;
