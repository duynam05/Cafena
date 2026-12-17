import { createElement } from "react";
import { CircleCheck as ActionCircleCheck, Package as ActionPackage, Truck as ActionTruck, CheckCheck as ActionCheckCheck, CircleX as ActionCircleX } from "lucide-react";
import { formatCurrency, getStatusStyle } from "./ordersUtils";

const orderActionIcons = { CONFIRMED: ActionCircleCheck, PROCESSING: ActionPackage, SHIPPING: ActionTruck, COMPLETED: ActionCheckCheck, CANCELLED: ActionCircleX };

function OrderDetails({ selectedOrder, updateOrderStatus, busy }) {
  if (!selectedOrder) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        Chọn một đơn hàng để xem chi tiết.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      {/* TIÊU ĐỀ CHI TIẾT */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <p className="font-mono text-xs text-slate-500">{selectedOrder.id}</p>

          <h2 className="mt-1 text-base font-bold text-slate-800">
            Chi tiết đơn hàng
          </h2>
        </div>

        <span
          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${getStatusStyle(selectedOrder.status)}`}
        >
          {selectedOrder.status}
        </span>
      </div>

      {/* THÔNG TIN KHÁCH HÀNG */}
      <div className="space-y-2 border-b border-slate-100 py-3 text-xs text-slate-600">
        <p>
          Khách hàng:{" "}
          <strong className="text-slate-800">{selectedOrder.customer}</strong> (
          {selectedOrder.phone})
        </p>

        <p>Địa chỉ: {selectedOrder.address}</p>
        <p>Thanh toán: {selectedOrder.paymentStatus}</p>
        <p>Ghi chú: {selectedOrder.note}</p>
      </div>

      {/* DANH SÁCH SẢN PHẨM */}
      <div className="space-y-3 border-b border-slate-100 py-3">
        {selectedOrder.items.map((item, index) => (
          <div key={index} className="flex justify-between gap-2 text-xs">
            <span className="text-slate-700">{item.name}</span>

            <span className="shrink-0 font-mono text-slate-700">
              {formatCurrency(item.price)}
            </span>
          </div>
        ))}

        <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-800">
          <span>Tổng thanh toán</span>

          <span className="font-mono">
            {formatCurrency(selectedOrder.total)}
          </span>
        </div>
      </div>

      {/* LỊCH SỬ TRẠNG THÁI */}
      <div className="py-3">
        <h3 className="mb-3 text-xs font-bold uppercase text-slate-500">
          Lịch sử trạng thái
        </h3>

        <div className="space-y-2">
          {selectedOrder.history.map((item, index) => (
            <div
              key={index}
              className="flex items-start justify-between gap-2 text-xs"
            >
              <span className="text-slate-600">• {item.action}</span>

              <span className="shrink-0 font-mono text-slate-400">
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {selectedOrder.next.map(([status, label]) => (
          <button key={status} type="button" disabled={busy}
            onClick={() => updateOrderStatus(status)}
            className="rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50" data-admin-action="" aria-label={label} title={label}>{createElement(orderActionIcons[status], { size: 18, "aria-hidden": true })}</button>
        ))}
      </div>
    </div>
  );
}

export default OrderDetails;
