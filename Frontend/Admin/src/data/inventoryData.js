export const currentUser = "Trần Hoàng";
export const types = { in: "Nhập kho", out: "Xuất kho", adjust: "Điều chỉnh" };

// Giờ địa phương dạng "YYYY-MM-DD HH:mm:ss"
export const timeString = (daysAgo = 0) =>
  new Date(Date.now() - daysAgo * 86400000).toLocaleString("sv-SE");

export const money = (n) => `${n.toLocaleString("vi-VN")} đ`;

export function getStatus({ stock, threshold }) {
  if (stock === 0) return "Hết hàng";
  return stock < threshold ? "Sắp hết" : "Ổn định";
}

const item = (code, name, price, stock, threshold = 15) => ({
  code,
  name,
  price,
  stock,
  threshold,
});

export const initialStock = [
  item("SP-001", "Arabica Cầu Đất 250g", 150000, 8),
  item("SP-002", "Fine Robusta Đắk Lắk 500g", 160000, 64),
  item("SP-003", "Cold Brew Cam Sả 330ml", 55000, 0, 20),
  item("SP-004", "Phin inox", 85000, 6, 10),
  item("SP-005", "Cà phê sữa đóng chai", 45000, 12, 20),
  item("SP-006", "Culi Buôn Ma Thuột 500g", 175000, 9),
  item("SP-007", "Trà ô long 200g", 120000, 40),
];

const move = (id, code, type, change, after, note, user, daysAgo) => ({
  id,
  code,
  type,
  change,
  after,
  note,
  user,
  time: timeString(daysAgo),
});

export const initialHistory = [
  move(1, "SP-001", "out", -12, 8, "#DH-084", "Trần Hoàng", 0),
  move(2, "SP-001", "in", 40, 20, "NCC Đà Lạt", "Lan Anh", 1),
  move(3, "SP-002", "in", 30, 64, "NCC Đắk Lắk", "Lan Anh", 3),
];
