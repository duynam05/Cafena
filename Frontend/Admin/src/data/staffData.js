export const CURRENT_USER_ID = 1; // tài khoản đang đăng nhập, sau này lấy từ đăng nhập

export const roles = { admin: "Admin", staff: "Staff" };
export const roleStyles = {
  admin: "bg-violet-50 text-violet-700",
  staff: "bg-blue-50 text-blue-700",
};

export const actions = [
  { key: "view", label: "XEM" },
  { key: "create", label: "TẠO" },
  { key: "edit", label: "SỬA" },
  { key: "delete", label: "XÓA" },
  { key: "approve", label: "DUYỆT" },
  { key: "export", label: "XUẤT" },
];

export const modules = [
  { id: "orders", name: "Đơn hàng" },
  { id: "payments", name: "Thanh toán & Hóa đơn" },
  { id: "promotions", name: "Hoàn tiền & Khuyến mãi" },
  { id: "products", name: "Sản phẩm & Kho" },
  { id: "customers", name: "Khách hàng & Đánh giá" },
  { id: "content", name: "Nội dung & Dịch vụ" },
  { id: "ai", name: "Gợi ý AI" },
  { id: "system", name: "Hệ thống" },
];

const build = (list) => Object.fromEntries(modules.map((m) => [m.id, list]));
export const fullPermissions = () => build(actions.map((a) => a.key));
export const viewOnlyPermissions = () => build(["view"]);

const staff = (id, name, email, role, active, permissions) => ({
  id,
  name,
  email,
  role,
  active,
  permissions,
});

export const initialStaff = [
  staff(
    1,
    "Trần Hoàng",
    "hoang.tran@cafena.vn",
    "admin",
    true,
    fullPermissions(),
  ),
  staff(2, "Nguyễn Lan Anh", "lananh@cafena.vn", "staff", true, {
    ...build([]),
    orders: ["view", "create", "edit", "approve", "export"],
    products: ["view", "create", "edit", "export"],
    promotions: ["view"],
  }),
  staff(3, "Phạm Quốc Việt", "viet.pham@cafena.vn", "staff", true, {
    ...viewOnlyPermissions(),
    orders: ["view", "edit"],
  }),
  staff(
    4,
    "Lê Thu Trang",
    "trang.le@cafena.vn",
    "staff",
    false,
    viewOnlyPermissions(),
  ),
];
