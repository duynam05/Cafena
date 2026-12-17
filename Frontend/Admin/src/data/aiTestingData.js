// Tên phương thức hiển thị. Đây là thuật toán chấm điểm mẫu, sau này thay bằng API gợi ý thật
export const METHOD = "Hybrid Embedding v2.1";

export const coffeeTypes = ["Bất kỳ", "Arabica", "Robusta", "Culi", "Blend"];
export const roastLevels = [
  { value: "any", label: "Bất kỳ" },
  { value: "light", label: "Rang nhạt (Light)" },
  { value: "medium", label: "Rang vừa (Medium)" },
  { value: "dark", label: "Rang đậm (Dark)" },
];

export const scenarios = [
  {
    id: 1,
    name: "Khách thích vị chua thanh, pha Pour Over",
    type: "Arabica",
    roast: "medium",
    flavors: "Hoa nhài, cam chanh, hậu ngọt",
    budget: 200000,
  },
  {
    id: 2,
    name: "Khách thích vị đậm, pha phin",
    type: "Robusta",
    roast: "dark",
    flavors: "Sô-cô-la, đậm, hậu ngọt",
    budget: 180000,
  },
  {
    id: 3,
    name: "Khách mới, ngân sách thấp",
    type: "Bất kỳ",
    roast: "medium",
    flavors: "Dễ uống, ngọt dịu",
    budget: 100000,
  },
  {
    id: 4,
    name: "Quà tặng cao cấp",
    type: "Arabica",
    roast: "light",
    flavors: "Hoa, trái cây",
    budget: 500000,
  },
];

const product = (code, name, price, type, roast, origin, process, flavors) => ({
  code,
  name,
  price,
  type,
  roast,
  origin,
  process,
  flavors,
});

export const catalog = [
  product(
    "SP-001",
    "Arabica Cầu Đất Rang Vừa 250g",
    150000,
    "Arabica",
    "medium",
    "Cầu Đất, Lâm Đồng",
    "Rửa",
    ["hoa nhài", "cam chanh", "hậu ngọt", "chua thanh"],
  ),
  product(
    "SP-008",
    "Ethiopia Yirgacheffe 250g",
    195000,
    "Arabica",
    "light",
    "Yirgacheffe, Ethiopia",
    "Rửa",
    ["hoa nhài", "cam quýt", "chanh", "trái cây", "chua thanh"],
  ),
  product(
    "SP-002",
    "Fine Robusta Đắk Lắk 500g",
    160000,
    "Robusta",
    "dark",
    "Đắk Lắk",
    "Khô",
    ["sô-cô-la", "đậm", "hậu ngọt"],
  ),
  product(
    "SP-009",
    "Culi Buôn Ma Thuột 500g",
    175000,
    "Culi",
    "dark",
    "Buôn Ma Thuột",
    "Khô",
    ["đậm", "đắng nhẹ", "hậu ngọt"],
  ),
  product(
    "SP-010",
    "Arabica Bourbon Rang Đậm 250g",
    140000,
    "Arabica",
    "dark",
    "Đà Lạt",
    "Mật ong",
    ["caramel", "sô-cô-la", "ngọt dịu"],
  ),
  product(
    "SP-011",
    "House Blend Dễ Uống 500g",
    95000,
    "Blend",
    "medium",
    "Phối trộn",
    "Khô",
    ["dễ uống", "ngọt dịu", "hạnh nhân"],
  ),
  product(
    "SP-012",
    "Geisha Panama 100g",
    480000,
    "Arabica",
    "light",
    "Boquete, Panama",
    "Rửa",
    ["hoa", "trái cây", "trà", "hoa nhài"],
  ),
  product(
    "SP-013",
    "Colombia Huila 250g",
    185000,
    "Arabica",
    "medium",
    "Huila, Colombia",
    "Rửa",
    ["caramel", "trái cây", "ngọt dịu", "cam"],
  ),
];
