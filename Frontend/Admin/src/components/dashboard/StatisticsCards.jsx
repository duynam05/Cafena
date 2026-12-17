import { ArrowUpRight } from "lucide-react";

function StatisticsCards({ statistics }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statistics.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">
                {item.title}
              </p>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.bg}`}
              >
                <Icon size={21} className={item.color} />
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-slate-800">
              {item.value}
            </h2>

            <p
              className={`mt-2 flex items-center gap-1 text-xs font-medium ${item.color}`}
            >
              <ArrowUpRight size={14} />
              {item.change}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default StatisticsCards;
