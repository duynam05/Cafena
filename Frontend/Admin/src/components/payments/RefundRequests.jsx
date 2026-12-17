import { CircleCheck as ActionCircleCheck, CircleX as ActionCircleX } from "lucide-react";


function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

function RefundRequests({ refunds, onApprove, onReject, onComplete }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 text-base font-bold text-slate-800">
        Yêu cầu hoàn tiền
      </h2>

      <div className="space-y-3">
        {refunds.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800">
                {item.id} <span className="text-slate-400">•</span>{" "}
                {item.orderId}
              </p>

              <span
                className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                  item.status === "Chờ duyệt"
                    ? "bg-amber-50 text-amber-700"
                    : item.status === "Đã hoàn tiền"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                }`}
              >
                {item.status}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Khách: {item.customer} · {item.reason}
            </p>

            <p className="mt-2 font-mono text-sm font-semibold text-slate-800">
              Số tiền hoàn: {formatCurrency(item.amount)}
            </p>

            {item.status === "Chờ duyệt" && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => onApprove(item.id)}
                  className="flex items-center justify-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white admin-hover"
                 data-admin-action="" aria-label={"Duyệt hoàn"} title={"Duyệt hoàn"}><ActionCircleCheck size={18} aria-hidden="true" /></button>

                <button
                  onClick={() => onReject(item.id)}
                  className="flex items-center justify-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 admin-hover"
                 data-admin-action="" aria-label={"Từ chối"} title={"Từ chối"}><ActionCircleX size={18} aria-hidden="true" /></button>
              </div>
            )}

            {item.status === "Đã duyệt" && (
              <button type="button" className="mt-2 rounded border px-3 py-2 text-xs" onClick={() => onComplete(item.id)} data-admin-action="" aria-label={"Xác nhận đã hoàn tiền"} title={"Xác nhận đã hoàn tiền"}><ActionCircleCheck size={18} aria-hidden="true" /></button>
            )}
            {item.date && (
              <p className="mt-2 text-xs text-slate-400">
                Ngày xử lý: {item.date}
              </p>
            )}
          </div>
        ))}

        {refunds.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            Chưa có yêu cầu hoàn tiền.
          </p>
        )}
      </div>
    </div>
  );
}

export default RefundRequests;
