export const currentUser = "Trần Hoàng";
export const statusLabels = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  rejected: "Đã từ chối",
};
export const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};
export const timeSlots = {
  morning: ["Sáng (trước 12:00)", (t) => t < "12:00"],
  afternoon: ["Chiều (12:00 - 17:00)", (t) => t >= "12:00" && t < "17:00"],
  evening: ["Tối (từ 17:00)", (t) => t >= "17:00"],
};

export const formatDate = (date) => date.split("-").reverse().join("/");
export const timeNow = () =>
  new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const booking = (
  code,
  name,
  phone,
  date,
  time,
  guests,
  status,
  request,
  history,
) => ({
  id: code,
  code,
  name,
  phone,
  date,
  time,
  guests,
  status,
  request,
  history,
});

export const initialReservations = [
  booking(
    "DB-0412",
    "Trần Ngọc Mai",
    "0903 551 820",
    "2026-12-12",
    "19:00",
    4,
    "pending",
    "Bàn gần cửa sổ",
    [{ time: "10:12", text: "Khách gửi yêu cầu bàn gần cửa sổ" }],
  ),
  booking(
    "DB-0411",
    "Phan Gia Huy",
    "0918 660 112",
    "2026-12-12",
    "14:30",
    2,
    "confirmed",
    "",
    [
      { time: "09:40", text: "Khách gửi yêu cầu đặt bàn" },
      { time: "09:55", text: "Trần Hoàng xác nhận đặt bàn" },
    ],
  ),
  booking(
    "DB-0410",
    "Lê Thu Trang",
    "0935 220 771",
    "2026-12-13",
    "09:00",
    6,
    "pending",
    "Sinh nhật, cần trang trí",
    [{ time: "08:20", text: "Khách gửi yêu cầu đặt bàn" }],
  ),
  booking(
    "DB-0409",
    "Vũ Đức Minh",
    "0977 410 336",
    "2026-12-14",
    "18:30",
    8,
    "rejected",
    "Họp nhóm",
    [
      { time: "11:05", text: "Khách gửi yêu cầu đặt bàn" },
      { time: "11:30", text: "Trần Hoàng từ chối: Hết bàn cho nhóm 8 người" },
    ],
  ),
];
