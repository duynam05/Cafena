import { useState } from "react";
import { types } from "../../data/inventoryData";

function StockHistory({ history, stock }) {
  const [filter, setFilter] = useState({
    code: "",
    user: "",
    from: "",
    to: "",
  });
  const bind = (key) => ({
    value: filter[key],
    onChange: (e) => setFilter({ ...filter, [key]: e.target.value }),
    className:
      "mt-1 block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2",
  });
  const users = [...new Set(history.map((h) => h.user))];
  const rows = history.filter((h) => {
    const date = h.time.slice(0, 10);
    return (
      (!filter.code || h.code === filter.code) &&
      (!filter.user || h.user === filter.user) &&
      (!filter.from || date >= filter.from) &&
      (!filter.to || date <= filter.to)
    );
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-lg font-bold">Tra cứu lịch sử biến động</h2>
      <div className="flex flex-wrap gap-3">
        <label>
          Sản phẩm
          <select {...bind("code")}>
            <option value="">Tất cả</option>
            {stock.map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} · {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Người thực hiện
          <select {...bind("user")}>
            <option value="">Tất cả</option>
            {users.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <label>
          Từ ngày
          <input type="date" {...bind("from")} />
        </label>
        <label>
          Đến ngày
          <input type="date" {...bind("to")} />
        </label>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[
                "THỜI GIAN",
                "SẢN PHẨM",
                "LOẠI",
                "THAY ĐỔI",
                "TỒN SAU",
                "NGƯỜI THỰC HIỆN",
                "GHI CHÚ",
              ].map((t) => (
                <th key={t} className="p-3">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((h) => (
              <tr key={h.id}>
                {[
                  h.time.slice(0, 16),
                  h.code,
                  types[h.type],
                  h.change > 0 ? `+${h.change}` : h.change,
                  h.after,
                  h.user,
                  h.note,
                ].map((v, i) => (
                  <td key={i} className="p-3">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="p-6 text-center text-slate-500">
          Không có biến động phù hợp.
        </p>
      )}
    </section>
  );
}

export default StockHistory;
