import { Search } from "lucide-react";

function ActivityLogFilters({
  search,
  setSearch,
  employee,
  setEmployee,
  module,
  setModule,
  action,
  setAction,
  date,
  setDate,
  employees,
  modules,
  actions,
}) {
  const selectClass =
    "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

  return (
    <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 lg:grid-cols-[minmax(220px,1fr)_auto_auto_auto_auto]">
      {/* Tìm theo mã đối tượng */}
      <div className="relative">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo mã đối tượng (#DH-084, SP-001)..."
          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>

      {/* Lọc nhân viên */}
      <select
        value={employee}
        onChange={(e) => setEmployee(e.target.value)}
        className={selectClass}
      >
        <option value="all">Nhân viên: Tất cả</option>
        {employees.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {/* Lọc module */}
      <select
        value={module}
        onChange={(e) => setModule(e.target.value)}
        className={selectClass}
      >
        <option value="all">Module: Tất cả</option>
        {modules.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {/* Lọc hành động */}
      <select
        value={action}
        onChange={(e) => setAction(e.target.value)}
        className={selectClass}
      >
        <option value="all">Hành động: Tất cả</option>
        {actions.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {/* Lọc thời gian */}
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className={selectClass}
      />
    </div>
  );
}

export default ActivityLogFilters;
