export const PAGE_SIZE = 5;

// Quyền theo vai trò, sau này lấy từ tài khoản đăng nhập
export const currentRole = "admin"; // thử: "manager" | "staff"
export const rolePermissions = {
  admin: ["edit", "lock"],
  manager: ["edit"],
  staff: [],
};

export const money = (n) => `${n.toLocaleString("vi-VN")} đ`;
export const totalSpent = (c) => c.spent ?? c.orders.reduce((sum, o) => sum + o.total, 0);
export const getTier = (total) =>
  total >= 3000000 ? "Vàng" : total >= 1000000 ? "Bạc" : "Đồng";

// Tạo đơn mẫu sao cho đúng số đơn và tổng chi tiêu
function makeOrders(customerId, count, total) {
  const each = Math.floor(total / count / 1000) * 1000;
  return Array.from({ length: count }, (_, i) => ({
    code: `#DH-2026-${customerId}${String(count - i).padStart(2, "0")}`,
    date: `2026-${String(12 - Math.floor(i / 2)).padStart(2, "0")}-05`,
    total: i === count - 1 ? total - each * (count - 1) : each,
  }));
}

export const initialCustomers = [
  [
    "Nguyễn Minh Anh",
    "minhanh@gmail.com",
    "0908412390",
    "42 Lê Lợi, Q.1, TP.HCM",
    14,
    4850000,
  ],
  [
    "Lê Quốc Bảo",
    "quocbao@outlook.com",
    "0912778210",
    "15 Trần Phú, Hải Châu, Đà Nẵng",
    6,
    1920000,
  ],
  [
    "Trần Thu Hà",
    "thuha@gmail.com",
    "0935112468",
    "8 Kim Mã, Ba Đình, Hà Nội",
    9,
    3200000,
  ],
  [
    "Phạm Gia Huy",
    "giahuy@gmail.com",
    "0987321654",
    "120 Nguyễn Trãi, Q.5, TP.HCM",
    3,
    780000,
  ],
  [
    "Võ Ngọc Lan",
    "ngoclan@yahoo.com",
    "0903456789",
    "27 Phan Đình Phùng, Đà Lạt",
    11,
    3650000,
  ],
  [
    "Đặng Hoàng Nam",
    "hoangnam@gmail.com",
    "0977654321",
    "5 Lạch Tray, Hải Phòng",
    2,
    410000,
  ],
  [
    "Bùi Khánh Vy",
    "khanhvy@gmail.com",
    "0966888123",
    "90 Hùng Vương, Huế",
    5,
    1350000,
  ],
].map(([name, email, phone, address, count, total], i) => ({
  id: i + 1,
  name,
  email,
  phone,
  address,
  locked: i === 5,
  orders: makeOrders(i + 1, count, total),
}));
