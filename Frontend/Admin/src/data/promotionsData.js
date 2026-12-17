// Quyền theo vai trò. Sau này lấy currentRole từ tài khoản đăng nhập.
export const currentRole = "admin"; // thử: "manager" | "staff"
export const rolePermissions = {
  admin: ["create", "edit", "toggle", "delete"],
  manager: ["create", "edit", "toggle"],
  staff: [],
};

export const audiences = ["Tất cả khách hàng", "Khách mới", "Khách chỉ định", "Danh mục chỉ định", "Sản phẩm chỉ định"];

export const initialPromotions = [
  {
    id: 1,
    code: "CAFENA15",
    name: "Chào khách mới",
    type: "percent",
    value: 15,
    maxDiscount: 50000,
    minOrder: 250000,
    start: "2026-12-01",
    end: "2026-12-31",
    audience: "Khách mới",
    used: 142,
    limit: 500,
    perCustomer: 1,
    paused: false,
    revenue: 42600000,
    conversion: 28.4,
    history: [{ order: "#DH-2026-084", discount: 45000, date: "2026-12-14" }],
  },
  {
    id: 2,
    code: "ROAST30K",
    name: "Ưu đãi hạt rang",
    type: "fixed",
    value: 30000,
    maxDiscount: 0,
    minOrder: 300000,
    start: "2026-12-01",
    end: "2027-01-15",
    audience: "Tất cả khách hàng",
    used: 89,
    limit: 200,
    perCustomer: 1,
    paused: true,
    revenue: 28900000,
    conversion: 19.7,
    history: [{ order: "#DH-2026-080", discount: 30000, date: "2026-12-10" }],
  },
];

export const money = (n) => `${Number(n).toLocaleString("vi-VN")} đ`;

export const statusStyles = {
  "Đang bật": "bg-emerald-50 text-emerald-700",
  "Tạm dừng": "bg-amber-50 text-amber-700",
  "Sắp diễn ra": "bg-sky-50 text-sky-700",
  "Hết hạn": "bg-slate-100 text-slate-500",
};

export function getStatus(p) {
  const today = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD
  if (p.end && p.end < today) return "Hết hạn";
  if (p.paused) return "Tạm dừng";
  return p.start > today ? "Sắp diễn ra" : "Đang bật";
}
