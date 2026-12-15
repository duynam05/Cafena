import { statusLabels } from "../../data/reviewsData";

function ReviewFilters({ filters, onChange }) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-5">
      <input
        value={filters.search}
        onChange={set("search")}
        placeholder="Tìm theo tên sản phẩm hoặc nội dung đánh giá..."
        className={`${box} min-w-[220px] flex-1`}
      />
      <select value={filters.rating} onChange={set("rating")} className={box}>
        <option value="all">Tất cả số sao</option>
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} sao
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
  );
}

export default ReviewFilters;
