import { money } from "../../data/promotionsData";

function PromotionDetail({ promotion: p }) {
  return (
    <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <h2 className="text-lg font-bold">Cấu hình & Hiệu quả</h2>
        <p className="text-xs text-slate-500">
          {p.code}: {p.start} đến {p.end}
        </p>
      </div>
      <dl className="space-y-2 text-sm">
        <div><dt>Doanh thu từ đơn hoàn thành</dt><dd className="font-bold">{p.revenue === undefined ? "—" : money(p.revenue)}</dd></div>
        <div><dt>Đối tượng áp dụng</dt><dd>{p.audience}</dd></div>
        <div><dt>Giới hạn lượt / khách</dt><dd>{p.perCustomer}</dd></div>
      </dl>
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
