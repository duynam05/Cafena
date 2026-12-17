import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function CategoryRevenue({ categoryRevenue }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-800">
          Doanh thu theo danh mục
        </h2>

        <Link
          to="/categories"
          className="flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
        >
          Chi tiết danh mục
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="space-y-5">
        {categoryRevenue.map((item) => (
          <div key={item.name}>
            <div className="mb-2 flex items-center justify-between gap-2 text-sm">
              <span className="font-medium text-slate-700">{item.name}</span>

              <span className="shrink-0 font-semibold text-slate-700">
                {item.revenue} ({item.percent}%)
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${item.color}`}
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryRevenue;
