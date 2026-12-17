export const currentUser = "Trần Hoàng";
export const staff = [
  "Nguyễn Lan Anh (Kinh doanh B2B)",
  "Trần Hoàng (Chăm sóc khách hàng)",
  "Phạm Quốc Việt (Vận hành)",
];
export const statusLabels = {
  new: "Mới tiếp nhận",
  processing: "Đang xử lý",
  done: "Đã xử lý",
};
export const statusStyles = {
  new: "bg-amber-50 text-amber-700",
  processing: "bg-sky-50 text-sky-700",
  done: "bg-emerald-50 text-emerald-700",
};

export const timeNow = () =>
  new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const contact = (
  id,
  name,
  subject,
  email,
  phone,
  receivedAt,
  message,
  status,
  assignee = "",
  note = "",
  history = [],
) => ({
  id,
  name,
  subject,
  email,
  phone,
  receivedAt,
  message,
  status,
  assignee,
  note,
  history,
});

export const initialContacts = [
  contact(
    1,
    "Đặng Hữu Phúc",
    "Hợp tác cung ứng hạt rang sỉ",
    "phuc.dang@highland-partner.vn",
    "0983 114 552",
    "12/12/2026 08:50",
    "Xin chào Cafena, quán mình ở Quận 3 đang cần báo giá hạt Arabica và Robusta rang mộc số lượng 30kg/tháng.",
    "new",
    "",
    "",
    [{ time: "08:50", text: "Tiếp nhận yêu cầu từ form website" }],
  ),
  contact(
    2,
    "Hoàng Thảo Vy",
    "Hỏi về khóa workshop pha chế",
    "vy.hoang@gmail.com",
    "0934 228 901",
    "11/12/2026 16:20",
    "Mình muốn biết lịch khóa workshop pha chế tháng sau và học phí.",
    "processing",
    staff[0],
    "Đã gửi bảng giá sỉ Q4/2026.",
    [
      { time: "16:20", text: "Tiếp nhận yêu cầu từ form website" },
      {
        time: "16:45",
        text: "Trần Hoàng phân công cho Nguyễn Lan Anh (Kinh doanh B2B)",
      },
    ],
  ),
  contact(
    3,
    "Lý Minh Khôi",
    "Phản ánh giao hàng chậm",
    "khoi.ly@gmail.com",
    "0901 333 224",
    "10/12/2026 09:12",
    "Đơn #DH-2026-066 đã quá 2 ngày so với dự kiến.",
    "done",
    staff[2],
    "Đã xin lỗi và hoàn phí vận chuyển.",
    [
      { time: "09:12", text: "Tiếp nhận yêu cầu từ form website" },
      {
        time: "11:30",
        text: 'Phạm Quốc Việt chuyển trạng thái sang "Đã xử lý"',
      },
    ],
  ),
  contact(
    4,
    "Ngô Thanh Tâm",
    "Đặt số lượng lớn cho sự kiện",
    "tam.ngo@events.vn",
    "0977 120 450",
    "09/12/2026 14:05",
    "Công ty cần 200 chai Cold Brew cho sự kiện cuối năm.",
    "new",
    "",
    "",
    [{ time: "14:05", text: "Tiếp nhận yêu cầu từ form website" }],
  ),
];
