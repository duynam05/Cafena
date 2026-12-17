import { useState } from "react";
import ReservationTable from "../components/reservations/ReservationTable";
import ReservationDetail from "../components/reservations/ReservationDetail";
import {
  initialReservations,
  currentUser,
  timeSlots,
  timeNow,
} from "../data/reservationsData";

function Reservations() {
  const [reservations, setReservations] = useState(initialReservations);
  const [filters, setFilters] = useState({
    search: "",
    date: "",
    slot: "all",
    status: "all",
  });
  const [selectedId, setSelectedId] = useState(initialReservations[0].id);

  // TÌM KIẾM VÀ LỌC THEO NGÀY, GIỜ, TRẠNG THÁI
  const keyword = filters.search.trim().toLowerCase();
  const filtered = reservations.filter(
    (r) =>
      `${r.code} ${r.name} ${r.phone}`.toLowerCase().includes(keyword) &&
      (!filters.date || r.date === filters.date) &&
      (filters.slot === "all" || timeSlots[filters.slot][1](r.time)) &&
      (filters.status === "all" || r.status === filters.status),
  );
  const selected = reservations.find((r) => r.id === selectedId);

  // XÁC NHẬN, TỪ CHỐI, SỬA GIỜ / SỐ KHÁCH VÀ GHI LỊCH SỬ
  const save = ({ time, guests, status, reason }) => {
    const logs = [];
    if (time !== selected.time)
      logs.push(`${currentUser} đổi giờ từ ${selected.time} sang ${time}`);
    if (guests !== selected.guests)
      logs.push(
        `${currentUser} đổi số khách từ ${selected.guests} sang ${guests}`,
      );
    if (status !== selected.status) {
      logs.push(
        status === "rejected"
          ? `${currentUser} từ chối: ${reason}`
          : `${currentUser} xác nhận đặt bàn`,
      );
    }
    const history = [
      ...selected.history,
      ...logs.map((text) => ({ time: timeNow(), text })),
    ];
    setReservations(
      reservations.map((r) =>
        r.id === selected.id ? { ...r, time, guests, status, history } : r,
      ),
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">
          NỘI DUNG & DỊCH VỤ
        </p>
        <h1 className="text-2xl font-bold">Quản lý đặt bàn</h1>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <ReservationTable
          reservations={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          filters={filters}
          onFilter={setFilters}
        />
        <ReservationDetail
          key={selected.id}
          reservation={selected}
          onSave={save}
        />
      </div>
    </div>
  );
}

export default Reservations;
