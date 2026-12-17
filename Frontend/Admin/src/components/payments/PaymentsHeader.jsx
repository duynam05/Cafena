import { ArrowDownToLine as ActionArrowDownToLine } from "lucide-react";


function PaymentsHeader({ transactions }) {
  const handleExport = () => {
    const headers = [
      "Mã giao dịch",
      "Mã đơn hàng",
      "Phương thức",
      "Số tiền",
      "Trạng thái",
      "Ngày giao dịch",
    ];

    const rows = transactions.map((item) => [
      item.id,
      item.orderId,
      item.method,
      item.amount,
      item.status,
      item.date,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((value) => `"${value}"`).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "danh-sach-giao-dich.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          BÁN HÀNG
        </p>

        <h1 className="text-2xl font-bold text-slate-800">
          Thanh toán & Hoàn tiền
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white admin-hover"
         data-admin-action="" aria-label={"Xuất sao kê"} title={"Xuất sao kê"}><ActionArrowDownToLine size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export default PaymentsHeader;
