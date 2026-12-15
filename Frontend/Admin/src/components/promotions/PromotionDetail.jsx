import { audiences, money } from "../../data/promotionsData";

function PromotionDetail({ promotion: p, canEdit, onChange }) {
  const box =
    "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 disabled:bg-slate-50";
  return (
    <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <h2 className="text-lg font-bold">Cấu hình & Hiệu quả</h2>
        <p className="text-xs text-slate-500">
          {p.code}: {p.start} đến {p.end}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Doanh thu từ mã</p>
          <p className="mt-1 text-lg font-bold">{money(p.revenue)}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Tỉ lệ chuyển đổi</p>
          <p className="mt-1 text-lg font-bold text-emerald-700">
            {p.conversion.toLocaleString("vi-VN")}%
          </p>
        </div>
      </div>
      <label className="block">
        Đối tượng áp dụng
        <select
          className={box}
          disabled={!canEdit}
          value={p.audience}
          onChange={(e) => onChange({ audience: e.target.value })}
        >
          {audiences.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Giới hạn lượt / khách
        <input
          type="number"
          min="1"
          className={box}
          disabled={!canEdit}
          value={p.perCustomer}
          onChange={(e) =>
            onChange({ perCustomer: Math.max(1, Number(e.target.value)) })
          }
        />
      </label>
      <div>
        <h3 className="text-xs font-semibold text-slate-500">
          LỊCH SỬ DÙNG MÃ GẦN ĐÂY
        </h3>
        <ul className="mt-2 space-y-1 text-slate-600">
          {p.history.map((h) => (
            <li key={h.order}>
              {h.order}: -{money(h.discount)}{" "}
              <span className="text-xs text-slate-400">({h.date})</span>
            </li>
          ))}
          {!p.history.length && <li>Chưa có lượt sử dụng.</li>}
        </ul>
      </div>
    </aside>
  );
}

export default PromotionDetail;
