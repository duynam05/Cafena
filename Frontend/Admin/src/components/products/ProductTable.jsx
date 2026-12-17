import { Eye as ActionEye, Pencil as ActionPencil, Copy as ActionCopy, ChevronLeft as ActionChevronLeft, ChevronRight as ActionChevronRight } from "lucide-react";
import { columns, statuses, PAGE_SIZE } from "../../data/productsData";

function cell(p, key) {
  if (key === "name")
    return (
      <>
        {p.name}
        <p className="text-xs text-slate-500">{p.description}</p>
      </>
    );
  if (key === "price") return `${p.price.toLocaleString("vi-VN")} đ`;
  if (key === "status") {
    const color =
      p.status === statuses[0]
        ? "bg-emerald-50 text-emerald-700"
        : "bg-amber-50 text-amber-700";
    return (
      <span
        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${color}`}
      >
        {p.status}
      </span>
    );
  }
  return p[key];
}

function ProductTable({
  products,
  hidden,
  selected,
  onToggle,
  onToggleAll,
  onView,
  onEdit,
  onCopy,
  page,
  totalPages,
  total,
  onPage,
}) {
  const shown = columns.filter((c) => !hidden.includes(c.key));
  const allChecked =
    products.length > 0 && products.every((p) => selected.includes(p.code));
  const first = total ? (page - 1) * PAGE_SIZE + 1 : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={() => onToggleAll(allChecked)}
                />
              </th>
              {shown.map((c) => (
                <th key={c.key} className="p-4">
                  {c.label}
                </th>
              ))}
              <th className="p-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {products.map((p) => (
              <tr
                key={p.code}
                className={selected.includes(p.code) ? "bg-emerald-50" : ""}
              >
                <td className="p-4">
                  <input
                    type="checkbox"
                    checked={selected.includes(p.code)}
                    onChange={() => onToggle(p.code)}
                  />
                </td>
                {shown.map((c) => (
                  <td key={c.key} className="p-4">
                    {cell(p, c.key)}
                  </td>
                ))}
                <td className="whitespace-nowrap p-4 text-right">
                  <button className="text-blue-600" onClick={() => onView(p)} data-admin-action="" aria-label={"Xem"} title={"Xem"}><ActionEye size={18} aria-hidden="true" /></button>
                  <button className="mx-3" onClick={() => onEdit(p)} data-admin-action="" aria-label={"Sửa"} title={"Sửa"}><ActionPencil size={18} aria-hidden="true" /></button>
                  <button
                    className="text-emerald-700"
                    onClick={() => onCopy([p.code])}
                   data-admin-action="" aria-label={"Sao chép"} title={"Sao chép"}><ActionCopy size={18} aria-hidden="true" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!total && (
        <p className="p-8 text-center text-slate-500">
          Không tìm thấy sản phẩm phù hợp.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-slate-500">
        <p>
          Hiển thị {first}–{first ? first + products.length - 1 : 0} trên{" "}
          {total} sản phẩm ({PAGE_SIZE} dòng/trang)
        </p>
        <div className="flex gap-2">
          <button
            disabled={page === 1}
            onClick={() => onPage(page - 1)}
            className="px-3 disabled:opacity-40"
           data-admin-action="" aria-label={"Trước"} title={"Trước"}><ActionChevronLeft size={18} aria-hidden="true" /></button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => onPage(n)}
              className={`h-8 w-8 rounded-lg ${n === page ? "bg-emerald-700 text-white" : "border border-slate-200"}`}
            >
              {n}
            </button>
          ))}
          <button
            disabled={page === totalPages}
            onClick={() => onPage(page + 1)}
            className="px-3 disabled:opacity-40"
           data-admin-action="" aria-label={"Sau"} title={"Sau"}><ActionChevronRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}

export default ProductTable;
