export const orderLabels = {
  PENDING: "Chờ xác nhận", CONFIRMED: "Đã xác nhận", PROCESSING: "Đang chuẩn bị",
  SHIPPING: "Đang giao", COMPLETED: "Hoàn thành", CANCELLED: "Đã hủy",
};
export const methods = { COD: "Tiền mặt (COD)", BANK_TRANSFER: "Chuyển khoản QR", VNPAY: "VNPay", MOMO: "MoMo" };
const paymentLabels = { UNPAID: "Chưa thanh toán", PAID: "Đã thanh toán", FAILED: "Thất bại", REFUND_PENDING: "Chờ hoàn tiền", REFUNDED: "Đã hoàn tiền" };
const progress = { PENDING: ["CONFIRMED", "Xác nhận đơn"], CONFIRMED: ["PROCESSING", "Chuẩn bị hàng"], PROCESSING: ["SHIPPING", "Giao hàng"], SHIPPING: ["COMPLETED", "Hoàn thành"] };
export const dateTime = (value) => value ? new Date(value).toLocaleString("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
}) : "";

export function toOrder(order) {
  const next = progress[order.status] ? [progress[order.status], ["CANCELLED", "Hủy đơn"]] : [];
  return {
    id: order.orderNumber, customer: order.recipientName, phone: order.recipientPhone,
    address: order.shippingAddress, note: order.note, date: dateTime(order.createdAt),
    dateKey: new Date(order.createdAt).toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }),
    payment: methods[order.paymentMethod] || order.paymentMethod,
    paymentStatus: paymentLabels[order.paymentStatus] || order.paymentStatus,
    total: order.totalAmount, status: orderLabels[order.status], next,
    items: order.items.map((item) => ({ name: item.quantity + " × " + item.productName, price: item.price * item.quantity })),
    history: order.statusHistory.map((item) => ({ action: orderLabels[item.status] + (item.note ? " · " + item.note : ""), time: dateTime(item.createdAt) })),
  };
}
