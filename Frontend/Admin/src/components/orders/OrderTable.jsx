import { formatCurrency, getStatusStyle } from "./ordersUtils";

function OrderTable({ filteredOrders, selectedOrderId, setSelectedOrderId }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:col-span-2">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-3 py-3">Mã đơn</th>
              <th className="px-3 py-3">Khách hàng</th>
              <th className="px-3 py-3">Thanh toán</th>
              <th className="px-3 py-3">Trạng thái</th>
              <th className="px-3 py-3 text-right">Tổng tiền</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredOrders.map((order) => (
              <tr
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                className={`cursor-pointer transition admin-hover ${
                  selectedOrderId === order.id ? "bg-emerald-50" : ""
                }`}
              >
                <td className="px-3 py-4 font-mono text-xs text-slate-700">
                  {order.id}
                </td>

                <td className="px-3 py-4">
                  <p className="font-medium text-slate-800">{order.customer}</p>

                  <p className="mt-1 text-xs text-slate-500">{order.date}</p>
                </td>

                <td className="px-3 py-4 text-xs text-slate-600">
                  {order.payment}
                  <p className="mt-1 font-medium">{order.paymentStatus}</p>
                </td>

                <td className="px-3 py-4">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusStyle(order.status)}`}
                  >
                    {order.status}
                  </span>
                </td>

                <td className="px-3 py-4 text-right font-mono text-xs text-slate-700">
                  {formatCurrency(order.total)}
                </td>
              </tr>
            ))}

            {filteredOrders.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Không tìm thấy đơn hàng phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default OrderTable;
