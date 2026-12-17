// Định dạng số tiền theo tiền Việt Nam
export const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN").format(value) + " đ";

// Lấy màu sắc tương ứng với trạng thái đơn hàng
export function getStatusStyle(status) {
  switch (status) {
    case "Chờ xác nhận":
      return "bg-amber-50 text-amber-700";

    case "Đang chuẩn bị":
      return "bg-purple-50 text-purple-700";

    case "Đang giao":
      return "bg-blue-50 text-blue-700";

    case "Yêu cầu trả hàng":
      return "bg-red-50 text-red-700";

    case "Hoàn thành":
      return "bg-emerald-50 text-emerald-700";

    case "Đã hủy":
      return "bg-slate-100 text-slate-600";

    default:
      return "bg-slate-100 text-slate-600";
  }
}
