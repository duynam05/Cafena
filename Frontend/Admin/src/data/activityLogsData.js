export const initialActivityLogs = [
  {
    id: 1,
    date: "2026-12-12",
    time: "09:18",
    employee: "Trần Hoàng",
    module: "Kho hàng",
    objectId: "SP-001",
    objectName: "Cà phê Đà Lạt",
    action: "Điều chỉnh tồn",
    result: "Thành công",
    reason: "Nhập bổ sung lô hàng Đà Lạt sáng 12/12",
    before: {
      stock: 8,
      status: "low",
    },
    after: {
      stock: 58,
      status: "ok",
    },
    canOpenRelatedRecord: true,
    relatedPath: "/inventory",
  },
  {
    id: 2,
    date: "2026-12-12",
    time: "09:05",
    employee: "Nguyễn Lan Anh",
    module: "Đơn hàng",
    objectId: "#DH-2026-083",
    objectName: "Đơn hàng Nguyễn Minh Anh",
    action: "Chuyển trạng thái",
    result: "Thành công",
    reason: "Xác nhận đơn hàng sau khi kiểm tra thanh toán",
    before: {
      status: "Chờ xác nhận",
    },
    after: {
      status: "Đang giao",
    },
    canOpenRelatedRecord: true,
    relatedPath: "/orders",
  },
  {
    id: 3,
    date: "2026-12-12",
    time: "08:42",
    employee: "Lê Minh Tuấn",
    module: "Sản phẩm",
    objectId: "SP-002",
    objectName: "Cà phê Arabica",
    action: "Cập nhật",
    result: "Thành công",
    reason: "Cập nhật giá bán sản phẩm",
    before: {
      price: "120.000đ",
      status: "Đang bán",
    },
    after: {
      price: "135.000đ",
      status: "Đang bán",
    },
    canOpenRelatedRecord: false,
    relatedPath: "/products",
  },
  {
    id: 4,
    date: "2026-12-11",
    time: "16:30",
    employee: "Trần Hoàng",
    module: "Khuyến mãi",
    objectId: "KM-001",
    objectName: "Khuyến mãi cuối tuần",
    action: "Tạo mới",
    result: "Thành công",
    reason: "Tạo chương trình khuyến mãi cuối tuần",
    before: {
      status: "Chưa tồn tại",
    },
    after: {
      status: "Đang hoạt động",
      discount: "15%",
    },
    canOpenRelatedRecord: true,
    relatedPath: "/promotions",
  },
  {
    id: 5,
    date: "2026-12-11",
    time: "14:15",
    employee: "Nguyễn Lan Anh",
    module: "Hóa đơn",
    objectId: "HD-2026-015",
    objectName: "Hóa đơn bán hàng",
    action: "Cập nhật",
    result: "Thất bại",
    reason: "Không thể cập nhật hóa đơn đã khóa",
    before: {
      status: "Đã khóa",
    },
    after: {
      status: "Không thay đổi",
    },
    canOpenRelatedRecord: true,
    relatedPath: "/invoices",
  },
];

export const activityLogEmployees = [
  "Trần Hoàng",
  "Nguyễn Lan Anh",
  "Lê Minh Tuấn",
];

export const activityLogModules = [
  "Kho hàng",
  "Đơn hàng",
  "Sản phẩm",
  "Khuyến mãi",
  "Hóa đơn",
];

export const activityLogActions = [
  "Điều chỉnh tồn",
  "Chuyển trạng thái",
  "Cập nhật",
  "Tạo mới",
  "Xóa",
];
