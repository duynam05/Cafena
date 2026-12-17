export const PAGE_SIZE = 5;
export const initialCategories = [
  "Kiến thức pha chế",
  "Nguồn gốc hạt",
  "Tin khuyến mãi",
];
export const statusLabels = {
  draft: "Bản nháp",
  published: "Đã xuất bản",
  hidden: "Đã ẩn",
};
export const statusStyles = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  hidden: "bg-slate-100 text-slate-500",
};

export const today = () => new Date().toLocaleDateString("vi-VN");

export const initialPosts = [
  [
    "Hướng dẫn pha Pour Over V60 chuẩn vị",
    0,
    "published",
    true,
    "11/12/2026",
    "v60-guide.jpg",
  ],
  ["Mùa thu hoạch Arabica Cầu Đất 2026", 1, "draft", false, "10/12/2026"],
  ["Cold Brew tại nhà trong 18 giờ", 0, "published", false, "08/12/2026"],
  ["Ưu đãi cuối năm tại Cafena", 2, "hidden", false, "05/12/2026"],
  ["Phân biệt Arabica và Robusta", 1, "published", false, "02/12/2026"],
  ["Cách bảo quản cà phê hạt", 0, "published", false, "28/11/2026"],
].map(([title, category, status, featured, updatedAt, coverName = ""], i) => ({
  id: i + 1,
  title,
  category: initialCategories[category],
  status,
  featured,
  updatedAt,
  coverName,
  cover: "",
  summary: "",
  content: `Nội dung mẫu của bài "${title}".`,
}));
