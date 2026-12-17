function StatusBadge({ locked }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${locked ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}
    >
      {locked ? "Đã khóa" : "Hoạt động"}
    </span>
  );
}

export default StatusBadge;
