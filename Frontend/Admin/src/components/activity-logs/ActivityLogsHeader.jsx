function ActivityLogsHeader() {
  return (
    <div className="mb-6">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Hệ thống
      </p>

      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
        Nhật ký thao tác (Audit Log)
      </h1>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Theo dõi lịch sử hoạt động và thay đổi dữ liệu trong hệ thống.
      </p>
    </div>
  );
}

export default ActivityLogsHeader;
