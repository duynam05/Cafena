import { FileDown } from "lucide-react";

function PageHeader({ timeRange, setTimeRange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      {/* TIÊU ĐỀ DASHBOARD */}
      <div>
        <p className="text-xs font-bold tracking-wider text-emerald-600">
          TỔNG QUAN
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-800">Dashboard</h1>

        <p className="mt-1 text-sm text-slate-500">
          Tổng quan hoạt động kinh doanh Cafena Coffee
        </p>
      </div>

      {/* BỘ LỌC THỜI GIAN */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          ["today", "Hôm nay"],
          ["week", "7 ngày"],
          ["month", "30 ngày"],
          ["thisMonth", "Tháng này"],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTimeRange(value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              timeRange === value
                ? "bg-emerald-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}

        <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
          <FileDown size={16} />
          Xuất báo cáo
        </button>
      </div>
    </div>
  );
}

export default PageHeader;
