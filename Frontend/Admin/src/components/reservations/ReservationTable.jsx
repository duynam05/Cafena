import {
  statusLabels,
  statusStyles,
  timeSlots,
  formatDate,
} from "../../data/reservationsData";

function ReservationTable({
  reservations,
  selectedId,
  onSelect,
  filters,
  onFilter,
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";
  const set = (key) => (e) => onFilter({ ...filters, [key]: e.target.value });

  return (
    <section className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-3 p-5">
        <input
          value={filters.search}
          onChange={set("search")}
          placeholder="Tìm mã đặt bàn, tên hoặc SĐT..."
          className={`${box} min-w-[200px] flex-1`}
        />
        <input
          type="date"
          value={filters.date}
          onChange={set("date")}
          className={box}
          title="Để trống để xem mọi ngày"
        />
        <select value={filters.slot} onChange={set("slot")} className={box}>
          <option value="all">Mọi khung giờ</option>
          {Object.entries(timeSlots).map(([key, [label]]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select value={filters.status} onChange={set("status")} className={box}>
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[
                "MÃ ĐẶT",
                "KHÁCH HÀNG",
                "NGÀY & GIỜ",
                "SỐ KHÁCH",
                "TRẠNG THÁI",
              ].map((t) => (
                <th key={t} className="p-4">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {reservations.map((r) => (
              <tr
                key={r.id}
                onClick={() => onSelect(r.id)}
                className={`cursor-pointer ${r.id === selectedId ? "bg-emerald-50" : "hover:bg-slate-50"}`}
              >
                <td className="p-4 font-mono">{r.code}</td>
                <td className="p-4">
                  {r.name}
                  <p className="text-xs text-slate-500">{r.phone}</p>
                </td>
                <td className="whitespace-nowrap p-4 font-mono">
                  {formatDate(r.date).slice(0, 5)} · {r.time}
                </td>
                <td className="whitespace-nowrap p-4">{r.guests} người</td>
                <td className="p-4">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${statusStyles[r.status]}`}
                  >
                    {statusLabels[r.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!reservations.length && (
        <p className="p-8 text-center text-slate-500">
          Không có lượt đặt bàn phù hợp.
        </p>
      )}
    </section>
  );
}

export default ReservationTable;
