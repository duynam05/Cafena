import { useState } from "react";
import { money, getStatus } from "../../data/inventoryData";

function InventoryTable({ stock, selectedCode, onSelect }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const keyword = search.trim().toLowerCase();
  const rows = stock.filter(
    (p) =>
      `${p.code} ${p.name}`.toLowerCase().includes(keyword) &&
      (status === "all" || getStatus(p) === status),
  );
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";

  return (
    <section className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex gap-3 p-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm sản phẩm trong kho..."
          className={`${box} min-w-0 flex-1`}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={box}
        >
          <option value="all">Tình trạng: Tất cả</option>
          <option>Ổn định</option>
          <option>Sắp hết</option>
          <option>Hết hàng</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="p-4">SẢN PHẨM</th>
              <th className="p-4 text-right">TỒN HIỆN TẠI</th>
              <th className="p-4">NGƯỠNG CẢNH BÁO</th>
              <th className="p-4 text-right">GIÁ TRỊ TỒN</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((p) => {
              const low = getStatus(p) !== "Ổn định";
              return (
                <tr
                  key={p.code}
                  onClick={() => onSelect(p.code)}
                  className={`cursor-pointer ${low ? "bg-red-50" : ""} ${p.code === selectedCode ? "outline outline-2 -outline-offset-2 outline-emerald-600" : ""}`}
                >
                  <td className="p-4">
                    {p.name}
                    <p className="font-mono text-xs text-slate-500">{p.code}</p>
                  </td>
                  <td
                    className={`p-4 text-right font-mono ${low ? "text-red-700" : ""}`}
                  >
                    {p.stock} {p.unit}
                  </td>
                  <td className="p-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${low ? "bg-white text-red-700" : "bg-emerald-50 text-emerald-700"}`}
                    >
                      {getStatus(p)}
                      {low && ` (≤ ${p.threshold})`}
                    </span>
                  </td>
                  <td className="whitespace-nowrap p-4 text-right font-mono">
                    {money(p.price * p.stock)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="p-8 text-center text-slate-500">
          Không có sản phẩm phù hợp.
        </p>
      )}
    </section>
  );
}

export default InventoryTable;
