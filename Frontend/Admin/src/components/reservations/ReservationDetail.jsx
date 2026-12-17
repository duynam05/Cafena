import { Save as ActionSave, CircleCheck as ActionCircleCheck, CircleX as ActionCircleX } from "lucide-react";
import { useState } from "react";
import {
  statusLabels,
  statusStyles,
  formatDate,
} from "../../data/reservationsData";

// Page truyền key theo mã đặt bàn nên bản nháp tự làm mới khi đổi lượt đặt
function ReservationDetail({ reservation: r, onSave }) {
  const [time, setTime] = useState(r.time);
  const [guests, setGuests] = useState(r.guests);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const box = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2";

  const changed = time !== r.time || Number(guests) !== r.guests;

  const submit = (status) => {
    if (
      !time ||
      !Number.isInteger(Number(guests)) ||
      guests < 1 ||
      guests > 50
    ) {
      return setError("Giờ đến và số khách (1 - 50) không hợp lệ.");
    }
    if (status === "rejected" && !reason.trim())
      return setError("Vui lòng nhập lý do từ chối.");
    setError("");
    onSave({ time, guests: Number(guests), status, reason: reason.trim() });
    setReason("");
  };

  return (
    <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold">Xử lý đặt bàn {r.code}</h2>
        <span
          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${statusStyles[r.status]}`}
        >
          {statusLabels[r.status]}
        </span>
      </div>
      <div className="space-y-1 text-slate-500">
        <p>
          Khách: <b className="text-slate-800">{r.name}</b> · {r.phone}
        </p>
        <p>Ngày đặt: {formatDate(r.date)}</p>
        {r.request && <p>Yêu cầu: {r.request}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label>
          Giờ đến
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={box}
          />
        </label>
        <label>
          Số khách
          <input
            type="number"
            min="1"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className={box}
          />
        </label>
      </div>
      {changed && (
        <button
          onClick={() => submit(r.status)}
          className="w-full rounded-lg border border-emerald-700 py-2 text-emerald-700"
         data-admin-action="" aria-label={"Lưu thay đổi giờ / số khách"} title={"Lưu thay đổi giờ / số khách"}><ActionSave size={18} aria-hidden="true" /></button>
      )}
      <label className="block">
        Lý do từ chối (nếu có)
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Ví dụ: Hết bàn khu vực ban công..."
          className={box}
        />
      </label>
      {error && <p className="text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={() => submit("confirmed")}
          disabled={r.status === "confirmed" && !changed}
          className="flex-1 rounded-lg bg-emerald-700 py-2.5 font-semibold text-white disabled:opacity-40"
         data-admin-action="" aria-label={"Xác nhận bàn"} title={"Xác nhận bàn"}><ActionCircleCheck size={18} aria-hidden="true" /></button>
        <button
          onClick={() => submit("rejected")}
          disabled={r.status === "rejected"}
          className="rounded-lg bg-red-50 px-5 text-red-700 disabled:opacity-40"
         data-admin-action="" aria-label={"Từ chối"} title={"Từ chối"}><ActionCircleX size={18} aria-hidden="true" /></button>
      </div>
      <div className="border-t border-slate-200 pt-3 text-slate-500">
        <h3 className="text-xs font-semibold">LỊCH SỬ XỬ LÝ</h3>
        <ul className="mt-2 space-y-1">
          {r.history.map((h, i) => (
            <li key={i}>
              • {h.time}: {h.text}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default ReservationDetail;
