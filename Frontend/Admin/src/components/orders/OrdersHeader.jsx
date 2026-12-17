import { Printer as ActionPrinter, ArrowDownToLine as ActionArrowDownToLine } from "lucide-react";


function OrdersHeader({ filteredOrders }) {
  // Xuất danh sách đơn hàng thành file CSV
  const handleExport = () => {
    const csv = [
      ["Mã đơn", "Khách hàng", "Thanh toán", "Trạng thái", "Tổng tiền"],
      ...filteredOrders.map((order) => [
        order.id,
        order.customer,
        order.payment,
        order.status,
        order.total,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "danh-sach-don-hang.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-slate-500">BÁN HÀNG</p>

        <h1 className="mt-1 text-2xl font-bold text-slate-800">
          Quản lý đơn hàng
        </h1>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 admin-hover"
         data-admin-action="" aria-label={"In danh sách"} title={"In danh sách"}><ActionPrinter size={18} aria-hidden="true" /></button>

        <button
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white admin-hover"
         data-admin-action="" aria-label={"Xuất Excel"} title={"Xuất Excel"}><ActionArrowDownToLine size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export default OrdersHeader;
