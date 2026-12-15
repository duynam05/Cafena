import { Search, CalendarDays } from "lucide-react";

function OrderFilters({
  search,
  setSearch,
  date,
  setDate,
  statusFilter,
  setStatusFilter,
  paymentFilter,
  setPaymentFilter,
}) {
  return (
    <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
      {/* TÌM KIẾM */}
      <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
        <Search size={17} className="shrink-0 text-slate-400" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo mã đơn (#DH-...) hoặc tên khách hàng..."
          className="w-full py-2.5 text-sm outline-none"
        />
      </div>

      {/* LỌC NGÀY */}
      <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
        <CalendarDays size={16} className="text-slate-400" />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-transparent py-2 text-sm text-slate-600 outline-none"
        />
      </div>

      {/* LỌC TRẠNG THÁI */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
      >
        <option>Tất cả trạng thái</option>
        <option>Chờ xác nhận</option>
        <option>Đang chuẩn bị</option>
        <option>Đang giao</option>
        <option>Yêu cầu trả hàng</option>
        <option>Hoàn thành</option>
        <option>Đã hủy</option>
      </select>

      {/* LỌC PHƯƠNG THỨC THANH TOÁN */}
      <select
        value={paymentFilter}
        onChange={(e) => setPaymentFilter(e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
      >
        <option>Mọi phương thức</option>
        <option>Chuyển khoản QR</option>
        <option>VNPay</option>
        <option>MoMo</option>
        <option>Tiền mặt (COD)</option>
      </select>
    </div>
  );
}

export default OrderFilters;
