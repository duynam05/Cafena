export const initialTransactions = [
  {
    id: "GD-99241",
    orderId: "#DH-2026-084",
    method: "Chuyển khoản QR",
    amount: 345000,
    status: "Chờ đối soát",
    date: "12/12/2026 09:15",
  },
  {
    id: "GD-99238",
    orderId: "#DH-2026-083",
    method: "VNPay",
    amount: 520000,
    status: "Đã khớp",
    date: "12/12/2026 08:42",
  },
];

export const initialRefunds = [
  {
    id: "#HT-109",
    orderId: "#DH-2026-082",
    customer: "Phạm Thu Hà",
    reason: "Giao sai đồ rang hạt",
    amount: 185000,
    status: "Chờ duyệt",
    date: "11/12/2026",
  },
  {
    id: "#HT-108",
    orderId: "#DH-2026-071",
    customer: "Nguyễn Minh Anh",
    reason: "Hoàn về MoMo lúc 10:20",
    amount: 120000,
    status: "Đã hoàn tiền",
    date: "11/12/2026",
  },
];

export const paymentStats = [
  {
    title: "CHUYỂN KHOẢN QR",
    amount: 68400000,
    percentage: "53% tổng doanh thu",
    color: "text-emerald-700",
  },
  {
    title: "VÍ ĐIỆN TỬ (MOMO/VNPAY)",
    amount: 36100000,
    percentage: "28% tổng doanh thu",
    color: "text-blue-700",
  },
  {
    title: "TIỀN MẶT (COD)",
    amount: 23930000,
    percentage: "19% tổng doanh thu",
    color: "text-slate-700",
  },
  {
    title: "ĐÃ HOÀN TIỀN",
    amount: 1450000,
    percentage: "3 yêu cầu đang chờ duyệt",
    color: "text-red-600",
  },
];
