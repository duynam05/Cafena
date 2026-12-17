export const PAGE_SIZE = 12;
export const categories = ["Cà phê hạt", "Cà phê pha máy", "Đồ uống"];
export const statuses = ["Đang bán", "Ngừng kinh doanh"];
export const columns = [
  { key: "code", label: "Mã SP" },
  { key: "name", label: "Tên sản phẩm" },
  { key: "category", label: "Loại" },
  { key: "price", label: "Giá bán" },
  { key: "status", label: "Trạng thái" },
];

const samples = [
  {
    name: "Arabica Cầu Đất Rang Vừa 250g",
    description: "Hương hoa nhài, chua thanh",
    category: categories[0],
    price: 150000,
  },
  {
    name: "Fine Robusta Đắk Lắk 500g",
    description: "Đậm vị sô-cô-la, hậu ngọt",
    category: categories[1],
    price: 160000,
  },
  {
    name: "Cold Brew Cam Sả 330ml",
    description: "Ủ lạnh 18 giờ, đóng chai",
    category: categories[2],
    price: 55000,
  },
];

export const makeCode = (n) => `SP-${String(n).padStart(3, "0")}`;
export const nextCode = (list) =>
  makeCode(
    Math.max(0, ...list.map((p) => Number(p.code.replace(/\D/g, "")) || 0)) + 1,
  );

export const initialProducts = Array.from({ length: 27 }, (_, i) => ({
  ...samples[i % 3],
  code: makeCode(i + 1),
  name:
    i < 3
      ? samples[i].name
      : `${samples[i % 3].name} - Lô ${Math.floor(i / 3) + 1}`,
  status: i === 2 ? statuses[1] : statuses[0],
  hasOrders: i % 2 === 0, // đã có lịch sử giao dịch
}));
