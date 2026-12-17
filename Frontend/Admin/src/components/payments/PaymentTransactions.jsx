import { CircleCheck as ActionCircleCheck } from "lucide-react";


function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

function PaymentTransactions({
  transactions,
  methodFilter,
  setMethodFilter,
  statusFilter,
  setStatusFilter,
  onConfirm,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-base font-bold text-slate-800">
          Giao dịch thanh toán
        </h2>

        <div className="flex flex-wrap gap-2">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="Tất cả phương thức">Tất cả phương thức</option>
            <option value="Chuyển khoản QR">Chuyển khoản QR</option>
            <option value="VNPay">VNPay</option>
            <option value="MoMo">MoMo</option>
            <option value="Tiền mặt (COD)">Tiền mặt (COD)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="Tất cả trạng thái">Tất cả trạng thái</option>
            <option value="Chờ đối soát">Chờ đối soát</option>
            <option value="Đã khớp">Đã khớp</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
              <th className="px-2 py-3 font-semibold">Mã GD</th>
              <th className="px-2 py-3 font-semibold">Đơn hàng</th>
              <th className="px-2 py-3 font-semibold">Phương thức</th>
              <th className="px-2 py-3 text-right font-semibold">Số tiền</th>
              <th className="px-2 py-3 text-center font-semibold">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {transactions.length > 0 ? (
              transactions.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 last:border-0 admin-hover"
                >
                  <td className="whitespace-nowrap px-2 py-4 font-medium text-slate-700">
                    {item.id}
                  </td>

                  <td className="whitespace-nowrap px-2 py-4 font-medium text-emerald-700">
                    {item.orderId}
                  </td>

                  <td className="whitespace-nowrap px-2 py-4 text-slate-600">
                    {item.method}
                  </td>

                  <td className="whitespace-nowrap px-2 py-4 text-right font-medium text-slate-700">
                    {formatCurrency(item.amount)}
                  </td>

                  <td className="whitespace-nowrap px-2 py-4 text-center">
                    {item.confirmable ? (
                      <button
                        onClick={() => onConfirm(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white admin-hover"
                       data-admin-action="" aria-label={"Xác nhận CK"} title={"Xác nhận CK"}><ActionCircleCheck size={18} aria-hidden="true" /></button>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        {item.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="px-3 py-8 text-center text-sm text-slate-500"
                >
                  Không tìm thấy giao dịch phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentTransactions;
