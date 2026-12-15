import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CreditCard,
  AlertTriangle,
} from "lucide-react";

// ========================================
// 1. DỮ LIỆU BIỂU ĐỒ DOANH THU
// ========================================

export const chartData = {
  today: [
    { day: "8h", current: 4, previous: 3 },
    { day: "10h", current: 7, previous: 5 },
    { day: "12h", current: 6, previous: 5 },
    { day: "14h", current: 10, previous: 8 },
    { day: "16h", current: 13, previous: 9 },
    { day: "18h", current: 11, previous: 10 },
    { day: "20h", current: 15, previous: 12 },
  ],

  week: [
    { day: "T2", current: 55, previous: 42 },
    { day: "T3", current: 82, previous: 65 },
    { day: "T4", current: 70, previous: 58 },
    { day: "T5", current: 105, previous: 85 },
    { day: "T6", current: 125, previous: 95 },
    { day: "T7", current: 92, previous: 88 },
    { day: "CN", current: 145, previous: 110 },
  ],

  month: [
    { day: "Tuần 1", current: 320, previous: 280 },
    { day: "Tuần 2", current: 420, previous: 350 },
    { day: "Tuần 3", current: 380, previous: 330 },
    { day: "Tuần 4", current: 510, previous: 420 },
  ],

  thisMonth: [
    { day: "T1", current: 520, previous: 460 },
    { day: "T2", current: 610, previous: 510 },
    { day: "T3", current: 570, previous: 490 },
    { day: "T4", current: 690, previous: 580 },
    { day: "T5", current: 740, previous: 620 },
    { day: "T6", current: 680, previous: 590 },
    { day: "T7", current: 820, previous: 700 },
  ],
};

// ========================================
// 2. DỮ LIỆU CÁC THẺ THỐNG KÊ
// ========================================

export const statistics = [
  {
    title: "DOANH THU",
    value: "128.450.000 ₫",
    change: "+14,2% so với kỳ trước",
    icon: DollarSign,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "SỐ ĐƠN HÀNG",
    value: "1.248",
    change: "+8,6% đơn hàng",
    icon: ShoppingBag,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "KHÁCH HÀNG",
    value: "3.420",
    change: "+12,4% khách mới",
    icon: Users,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "SẢN PHẨM ĐANG BÁN",
    value: "86",
    change: "5 sản phẩm sắp hết",
    icon: Package,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
];

// ========================================
// 3. ĐƠN HÀNG THEO TRẠNG THÁI
// ========================================

export const orderStatuses = [
  {
    name: "Hoàn thành",
    value: 984,
    percent: 77,
    color: "bg-emerald-500",
  },
  {
    name: "Đang giao",
    value: 142,
    percent: 11,
    color: "bg-blue-500",
  },
  {
    name: "Chờ xác nhận",
    value: 96,
    percent: 8,
    color: "bg-orange-500",
  },
  {
    name: "Đã hủy / Hoàn",
    value: 46,
    percent: 4,
    color: "bg-red-500",
  },
];

// ========================================
// 4. SẢN PHẨM BÁN CHẠY
// ========================================

export const bestProducts = [
  {
    name: "Arabica Cầu Đất Rang Vừa 250g",
    detail: "Cà phê hạt rang - 312 gói đã bán",
    revenue: "46.800.000 ₫",
  },
  {
    name: "Cold Brew Cam Sả 330ml",
    detail: "Đồ uống đóng chai - 428 chai",
    revenue: "23.540.000 ₫",
  },
  {
    name: "Fine Robusta Đắk Lắk 500g",
    detail: "Cà phê máy - 196 gói",
    revenue: "31.360.000 ₫",
  },
];

// ========================================
// 5. DOANH THU THEO DANH MỤC
// ========================================

export const categoryRevenue = [
  {
    name: "Cà phê hạt rang xay",
    revenue: "64.200.000 ₫",
    percent: 50,
    color: "bg-emerald-500",
  },
  {
    name: "Đồ uống pha chế tại quầy",
    revenue: "35.980.000 ₫",
    percent: 28,
    color: "bg-blue-500",
  },
  {
    name: "Dụng cụ pha chế & Phin",
    revenue: "17.980.000 ₫",
    percent: 14,
    color: "bg-purple-500",
  },
  {
    name: "Bánh & Combo quà tặng",
    revenue: "10.310.000 ₫",
    percent: 8,
    color: "bg-orange-500",
  },
];

// ========================================
// 6. CÁC CÔNG VIỆC CẦN XỬ LÝ
// ========================================

export const quickActions = [
  {
    title: "Đơn chờ xác nhận",
    description: "Mở danh sách đơn chờ xử lý",
    count: "12 đơn chờ",
    icon: Clock,
    color: "text-orange-600",
    bg: "bg-orange-50",
    path: "/orders",
  },
  {
    title: "Chờ đối soát chuyển khoản",
    description: "Kiểm tra và xác nhận thanh toán",
    count: "4 giao dịch",
    icon: CreditCard,
    color: "text-blue-600",
    bg: "bg-blue-50",
    path: "/payments",
  },
  {
    title: "Hàng sắp hết tồn kho",
    description: "Nhập kho bổ sung kịp thời",
    count: "5 mặt hàng",
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
    path: "/inventory",
  },
];
