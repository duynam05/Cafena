import { Search } from "lucide-react";

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

function InvoiceTable({
  invoices,
  selectedInvoiceId,
  setSelectedInvoiceId,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* TÌM KIẾM VÀ LỌC */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã hóa đơn (HD-...) hoặc mã đơn..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm outline-none focus:border-emerald-600 focus:bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-600"
        >
          <option value="Tất cả trạng thái">Tất cả trạng thái</option>
          <option value="Đã thanh toán">Đã thanh toán</option>
          <option value="Chờ thanh toán">Chờ thanh toán</option>
        </select>
      </div>

      {/* BẢNG HÓA ĐƠN */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="px-4 py-3 font-semibold">Mã hóa đơn</th>

              <th className="px-4 py-3 font-semibold">Mã đơn</th>

              <th className="px-4 py-3 font-semibold">Khách hàng</th>

              <th className="px-4 py-3 font-semibold">Trạng thái</th>

              <th className="px-4 py-3 text-right font-semibold">Tổng tiền</th>
            </tr>
          </thead>

          <tbody>
            {invoices.length > 0 ? (
              invoices.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedInvoiceId(item.id)}
                  className={`cursor-pointer border-b border-slate-100 last:border-0 hover:bg-emerald-50 ${
                    selectedInvoiceId === item.id ? "bg-emerald-50" : "bg-white"
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-slate-800">
                    {item.id}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 font-mono font-medium text-emerald-700">
                    {item.orderId}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                    {item.customer}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        item.status === "Đã thanh toán"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right font-mono text-slate-800">
                    {formatCurrency(item.total)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Không tìm thấy hóa đơn phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InvoiceTable;
