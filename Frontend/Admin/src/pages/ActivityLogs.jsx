import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  initialActivityLogs,
  activityLogEmployees,
  activityLogModules,
  activityLogActions,
} from "../data/activityLogsData";

import ActivityLogsHeader from "../components/activity-logs/ActivityLogsHeader";
import ActivityLogFilters from "../components/activity-logs/ActivityLogFilters";
import ActivityLogsTable from "../components/activity-logs/ActivityLogsTable";
import ActivityLogDetails from "../components/activity-logs/ActivityLogDetails";

function ActivityLogs() {
  const navigate = useNavigate();

  // Các điều kiện lọc
  const [search, setSearch] = useState("");
  const [employee, setEmployee] = useState("all");
  const [module, setModule] = useState("all");
  const [action, setAction] = useState("all");
  const [date, setDate] = useState("2026-12-12");

  // Sự kiện đang được chọn
  const [selectedLogId, setSelectedLogId] = useState(
    initialActivityLogs[0]?.id ?? null,
  );

  // Lọc dữ liệu nhật ký
  const filteredLogs = useMemo(() => {
    return initialActivityLogs.filter((log) => {
      const keyword = search.trim().toLowerCase();

      const matchSearch =
        !keyword ||
        log.objectId.toLowerCase().includes(keyword) ||
        log.objectName.toLowerCase().includes(keyword);

      const matchEmployee = employee === "all" || log.employee === employee;

      const matchModule = module === "all" || log.module === module;

      const matchAction = action === "all" || log.action === action;

      const matchDate = !date || log.date === date;

      return (
        matchSearch && matchEmployee && matchModule && matchAction && matchDate
      );
    });
  }, [search, employee, module, action, date]);

  // Xác định sự kiện đang được chọn
  const selectedLog =
    filteredLogs.find((log) => log.id === selectedLogId) ||
    filteredLogs[0] ||
    null;

  // Mở bản ghi liên quan
  const handleOpenRecord = (log) => {
    if (!log.canOpenRelatedRecord || !log.relatedPath) {
      return;
    }

    navigate(log.relatedPath);
  };

  return (
    <div>
      {/* Tiêu đề */}
      <ActivityLogsHeader />

      {/* Bộ lọc */}
      <ActivityLogFilters
        search={search}
        setSearch={setSearch}
        employee={employee}
        setEmployee={setEmployee}
        module={module}
        setModule={setModule}
        action={action}
        setAction={setAction}
        date={date}
        setDate={setDate}
        employees={activityLogEmployees}
        modules={activityLogModules}
        actions={activityLogActions}
      />

      {/* Bảng nhật ký và chi tiết */}
      <div className="grid grid-cols-1 items-start gap-4 2xl:grid-cols-[minmax(0,1.7fr)_minmax(350px,0.8fr)]">
        <ActivityLogsTable
          logs={filteredLogs}
          selectedLog={selectedLog}
          onSelect={(log) => setSelectedLogId(log.id)}
        />

        <ActivityLogDetails log={selectedLog} onOpenRecord={handleOpenRecord} />
      </div>
    </div>
  );
}

export default ActivityLogs;
