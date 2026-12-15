export const PAGE_SIZE = 6; // số danh mục gốc mỗi trang

const category = (id, name, parentId = null, visible = true) => ({
  id,
  name,
  parentId,
  visible,
});

export const initialCategories = [
  category(1, "Cà phê hạt rang xay"),
  category(2, "Arabica Cầu Đất", 1),
  category(3, "Fine Robusta", 1),
  category(4, "Đồ uống pha chế"),
  category(5, "Cold Brew", 4),
  category(6, "Cà phê sữa", 4),
  category(7, "Dụng cụ pha chế & Phin", null, false),
  category(8, "Trà"),
  category(9, "Bánh ngọt"),
  category(10, "Quà tặng"),
  category(11, "Cà phê nhân xanh"),
  category(12, "Phụ kiện"),
];

// [mã danh mục, số lượng, tên mẫu]
const groups = [
  [2, 18, "Arabica Cầu Đất 250g"],
  [3, 14, "Fine Robusta 500g"],
  [5, 12, "Cold Brew Cam Sả 330ml"],
  [6, 16, "Cà phê sữa đá"],
  [7, 16, "Phin inox"],
  [null, 3, "Sản phẩm chưa phân loại"],
];

export const initialCategoryProducts = groups
  .flatMap(([categoryId, count, name]) =>
    Array.from({ length: count }, (_, i) => ({
      categoryId,
      name: i ? `${name} - Mẫu ${i + 1}` : name,
    })),
  )
  .map((p, i) => ({ ...p, code: `SP-${String(i + 1).padStart(3, "0")}` }));

// id của một danh mục và toàn bộ danh mục con
export const subtreeIds = (list, id) => [
  id,
  ...list
    .filter((c) => c.parentId === id)
    .flatMap((c) => subtreeIds(list, c.id)),
];

export const treeOptions = (list, parentId = null, depth = 0) =>
  list
    .filter((c) => c.parentId === parentId)
    .flatMap((c) => [
      { id: c.id, label: "— ".repeat(depth) + c.name },
      ...treeOptions(list, c.id, depth + 1),
    ]);
