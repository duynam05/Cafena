import { Printer as ActionPrinter, ArrowDownToLine as ActionArrowDownToLine } from "lucide-react";


function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

function InvoicePreview({ invoice }) {
  const handlePrint = () => {
    window.print();
  };

  if (!invoice) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        Chọn một hóa đơn để xem trước.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* TIÊU ĐỀ XEM TRƯỚC */}
      <div className="mb-4 flex items-start justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <p className="font-mono text-sm text-slate-500">{invoice.id}</p>

          <h2 className="text-xl font-bold text-slate-800">
            Xem trước hóa đơn
          </h2>
        </div>

        <span
          className={`mt-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
            invoice.status === "Đã thanh toán"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {invoice.status}
        </span>
      </div>

      {/* NỘI DUNG HÓA ĐƠN */}
      <div
        id="invoice-print-area"
        className="rounded-lg border border-slate-200 bg-slate-50 p-4"
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">
            CAFENA COFFEE ROASTERY
          </h3>

          <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
            {invoice.date}
          </p>
        </div>

        <div className="mb-3 border-b border-slate-200 pb-3 text-sm text-slate-600">
          Khách hàng: {invoice.customer} · MST: {invoice.taxCode}
        </div>

        <div className="space-y-2">
          {invoice.items.map((item, index) => (
            <div
              key={index}
              className="flex justify-between gap-3 text-sm text-slate-700"
            >
              <span>
                {item.name} x{item.quantity}
              </span>

              <span className="whitespace-nowrap font-mono">
                {formatCurrency(item.total)}
              </span>
            </div>
          ))}

          <div className="flex justify-between gap-3 border-b border-slate-200 pb-2 text-sm text-slate-700">
            <span>Phí vận chuyển</span>

            <span className="whitespace-nowrap font-mono">
              {formatCurrency(invoice.shippingFee)}
            </span>
          </div>

          <div className="flex justify-between gap-3 pt-1 text-sm font-bold text-slate-900">
            <span>Tổng cộng (VAT 8%)</span>

            <span className="whitespace-nowrap font-mono">
              {formatCurrency(invoice.total)}
            </span>
          </div>
        </div>
      </div>

      {/* NÚT IN VÀ TẢI PDF */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 admin-hover"
         data-admin-action="" aria-label={"In hóa đơn"} title={"In hóa đơn"}><ActionPrinter size={18} aria-hidden="true" /></button>

        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white admin-hover"
         data-admin-action="" aria-label={"Tải PDF"} title={"Tải PDF"}><ActionArrowDownToLine size={18} aria-hidden="true" /></button>
      </div>

      {/* CHỈ IN PHẦN NỘI DUNG HÓA ĐƠN */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden !important;
            }

            #invoice-print-area,
            #invoice-print-area * {
              visibility: visible !important;
            }

            #invoice-print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              border: none;
              background: white;
            }
          }
        `}
      </style>
    </div>
  );
}

export default InvoicePreview;
