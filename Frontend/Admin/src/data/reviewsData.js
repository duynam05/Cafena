// Quyền theo vai trò, sau này lấy từ tài khoản đăng nhập
export const currentRole = "admin"; // thử: "manager" | "staff"
export const rolePermissions = {
  admin: ["approve", "hide", "reply", "delete"],
  manager: ["approve", "hide", "reply"],
  staff: ["reply"],
};

export const statusLabels = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  hidden: "Đã ẩn",
};
export const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  hidden: "bg-slate-100 text-slate-500",
};

const review = (
  id,
  product,
  customer,
  email,
  rating,
  date,
  content,
  order,
  orderDate,
  status,
  reply = "",
) => ({
  id,
  product,
  customer,
  email,
  rating,
  date,
  content,
  order,
  orderDate,
  status,
  reply,
});

export const initialReviews = [
  review(
    1,
    "Arabica Cầu Đất Rang Vừa 250g",
    "Nguyễn Minh Anh",
    "minhanh@gmail.com",
    5,
    "12/12/2026",
    "Hạt rang rất đều, thơm mùi hoa nhài đặc trưng khi pha pour-over. Đóng gói van một chiều cẩn thận.",
    "#DH-2026-079",
    "08/12/2026",
    "pending",
  ),
  review(
    2,
    "Fine Robusta Đắk Lắk 500g",
    "Lê Quốc Bảo",
    "quocbao@outlook.com",
    4,
    "11/12/2026",
    "Vị đậm, hậu ngọt. Giao hàng hơi chậm một ngày.",
    "#DH-2026-071",
    "06/12/2026",
    "pending",
  ),
  review(
    3,
    "Cold Brew Cam Sả 330ml",
    "Trần Thu Hà",
    "thuha@gmail.com",
    5,
    "09/12/2026",
    "Uống mát, thơm mùi sả, sẽ mua lại.",
    "#DH-2026-064",
    "05/12/2026",
    "approved",
    "Cafena cảm ơn bạn đã ủng hộ!",
  ),
  review(
    4,
    "Phin inox",
    "Phạm Gia Huy",
    "giahuy@gmail.com",
    2,
    "05/12/2026",
    "Nắp phin bị móp khi nhận hàng.",
    "#DH-2026-052",
    "01/12/2026",
    "approved",
  ),
  review(
    5,
    "Arabica Cầu Đất Rang Vừa 250g",
    "Tài khoản ẩn danh",
    "spam@example.com",
    1,
    "02/12/2026",
    "Vào trang của tôi để nhận mã giảm giá miễn phí!!!",
    null,
    null,
    "hidden",
  ),
];
