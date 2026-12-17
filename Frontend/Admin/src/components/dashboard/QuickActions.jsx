import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare, CalendarDays } from "lucide-react";

function QuickActions({ quickActions }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* CÁC CÔNG VIỆC CẦN XỬ LÝ */}
      {quickActions.map((item) => {
        const Icon = item.icon;

        return (
          <Link
            key={item.title}
            to={item.path}
            className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.bg} ${item.color}`}
              >
                {item.count}
              </span>

              <ArrowRight
                size={18}
                className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600"
              />
            </div>

            <div className="mt-4 flex items-center gap-2">
              <Icon size={19} className={item.color} />

              <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
            </div>

            <p className="mt-2 text-xs text-slate-500">{item.description}</p>
          </Link>
        );
      })}

      {/* LIÊN HỆ VÀ ĐẶT BÀN */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            7 yêu cầu mới
          </span>

          <ArrowRight size={18} className="text-slate-400" />
        </div>

        <div className="mt-4 flex items-center gap-2">
          <MessageSquare size={19} className="text-emerald-600" />

          <h3 className="text-sm font-bold text-slate-800">Yêu cầu mới</h3>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Liên hệ khách hàng và đặt bàn mới
        </p>

        <div className="mt-3 flex gap-4 text-xs font-semibold">
          <Link to="/contacts" className="text-emerald-600 hover:underline">
            Liên hệ
          </Link>

          <Link
            to="/reservations"
            className="flex items-center gap-1 text-emerald-600 hover:underline"
          >
            <CalendarDays size={13} />
            Đặt bàn
          </Link>
        </div>
      </div>
    </div>
  );
}

export default QuickActions;
