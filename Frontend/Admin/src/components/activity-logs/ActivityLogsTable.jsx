function ActivityLogsTable({ logs, selectedLog, onSelect }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <tr>
              <th className="px-4 py-4 font-semibold">Thời gian</th>
              <th className="px-4 py-4 font-semibold">Nhân viên</th>
              <th className="px-4 py-4 font-semibold">Module / Đối tượng</th>
              <th className="px-4 py-4 font-semibold">Hành động</th>
              <th className="px-4 py-4 font-semibold">Kết quả</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.length > 0 ? (
              logs.map((log) => {
                const isSelected = selectedLog?.id === log.id;

                return (
                  <tr
                    key={log.id}
                    onClick={() => onSelect(log)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-slate-700 dark:text-slate-300">
                      {log.date.slice(8, 10)}/{log.date.slice(5, 7)} {log.time}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-700 dark:text-slate-300">
                      {log.employee}
                    </td>

                    <td className="px-4 py-4">
                      <div className="font-medium text-slate-700 dark:text-slate-200">
                        {log.module} ·{" "}
                        <span className="font-mono text-emerald-700 dark:text-emerald-400">
                          {log.objectId}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {log.objectName}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-700 dark:text-slate-300">
                      {log.action}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                          log.result === "Thành công"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                            : "bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                        }`}
                      >
                        {log.result}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  Không tìm thấy nhật ký thao tác phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Hiển thị {logs.length} bản ghi
      </div>
    </div>
  );
}

export default ActivityLogsTable;
