import { ExternalLink as ActionExternalLink } from "lucide-react";
import { FileClock } from "lucide-react";

function ActivityLogDetails({ log, onOpenRecord }) {
  if (!log) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
        <FileClock size={32} className="mx-auto mb-3 text-slate-400" />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Chọn một sự kiện để xem chi tiết.
        </p>
      </div>
    );
  }

  const formatValue = (value) => {
    if (typeof value === "object" && value !== null) {
      return Object.entries(value)
        .map(([key, item]) => `${key}: ${item}`)
        .join("\n");
    }

    return String(value);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      {/* Tiêu đề */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Chi tiết sự kiện
        </h2>

        {log.canOpenRelatedRecord ? (
          <button
            type="button"
            onClick={() => onOpenRecord(log)}
            className="flex shrink-0 items-center gap-1 text-sm font-medium text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400"
           data-admin-action="" aria-label={"Mở bản ghi " + log.objectId} title={"Mở bản ghi " + log.objectId}><ActionExternalLink size={18} aria-hidden="true" /></button>
        ) : (
          <span className="shrink-0 text-xs text-slate-400">
            Không có quyền mở
          </span>
        )}
      </div>

      {/* Thông tin sự kiện */}
      <div className="space-y-3 py-4 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-slate-500 dark:text-slate-400">Nhân viên</span>
          <span className="text-right font-medium text-slate-800 dark:text-slate-200">
            {log.employee}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-slate-500 dark:text-slate-400">Hành động</span>
          <span className="text-right font-medium text-slate-800 dark:text-slate-200">
            {log.action}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-slate-500 dark:text-slate-400">Kết quả</span>
          <span
            className={`font-semibold ${
              log.result === "Thành công"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {log.result}
          </span>
        </div>

        <div>
          <p className="mb-1 text-slate-500 dark:text-slate-400">Lý do</p>
          <p className="font-medium text-slate-800 dark:text-slate-200">
            {log.reason}
          </p>
        </div>
      </div>

      {/* Thay đổi trước và sau */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-red-50 p-3 dark:bg-red-950/40">
          <p className="mb-2 text-xs font-bold uppercase text-red-700 dark:text-red-400">
            Trước
          </p>

          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-5 text-slate-700 dark:text-slate-300">
            {formatValue(log.before)}
          </pre>
        </div>

        <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/40">
          <p className="mb-2 text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
            Sau
          </p>

          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-5 text-slate-700 dark:text-slate-300">
            {formatValue(log.after)}
          </pre>
        </div>
      </div>

      {/* Thông tin thời gian */}
      <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800">
        Thời gian ghi nhận: {log.time} - {log.date}
      </div>
    </div>
  );
}

export default ActivityLogDetails;
