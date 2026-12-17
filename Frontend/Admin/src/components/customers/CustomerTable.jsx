import { ChevronLeft as ActionChevronLeft, ChevronRight as ActionChevronRight } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { money, totalSpent } from "../../data/customersData";

function CustomerTable({
  customers,
  selectedId,
  onSelect,
  search,
  onSearch,
  status,
  onStatus,
  page,
  totalPages,
  onPage,
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";
  const pageButton =
    "rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40";

  return (
    <section className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex gap-3 p-5">
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Tìm theo tên, email hoặc số điện thoại..."
          className={`${box} min-w-0 flex-1`}
        />
        <select
          value={status}
          onChange={(e) => onStatus(e.target.value)}
          className={box}
        >
          <option value="all">Trạng thái: Tất cả</option>
          <option value="active">Hoạt động</option>
          <option value="locked">Đã khóa</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {["KHÁCH HÀNG", "SỐ ĐƠN", "TỔNG CHI TIÊU", "TRẠNG THÁI"].map(
                (t) => (
                  <th key={t} className="p-4">
                    {t}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {customers.map((c) => (
              <tr
                key={c.id}
                onClick={() => onSelect(c.id)}
                className={`cursor-pointer ${c.id === selectedId ? "bg-emerald-50" : "admin-hover"}`}
              >
                <td className="p-4">
                  {c.name}
                  <p className="text-xs text-slate-500">
                    {c.email} · {c.phone}
                  </p>
                </td>
                <td className="p-4">{c.orders.length}</td>
                <td className="whitespace-nowrap p-4 font-mono">
                  {money(totalSpent(c))}
                </td>
                <td className="p-4">
                  <StatusBadge locked={c.locked} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!customers.length && (
        <p className="p-8 text-center text-slate-500">
          Không tìm thấy khách hàng phù hợp.
        </p>
      )}
      <div className="flex items-center justify-between border-t border-slate-200 p-4 text-slate-500">
        <p>
          Trang {page} / {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            disabled={page === 1}
            onClick={() => onPage(page - 1)}
            className={pageButton}
           data-admin-action="" aria-label={"Trước"} title={"Trước"}><ActionChevronLeft size={18} aria-hidden="true" /></button>
          <button
            disabled={page === totalPages}
            onClick={() => onPage(page + 1)}
            className={pageButton}
           data-admin-action="" aria-label={"Sau"} title={"Sau"}><ActionChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  );
}

export default CustomerTable;
