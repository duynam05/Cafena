import { money, getStatus, timeString } from "../../data/inventoryData";

function InventoryStats({ stock, history }) {
  const today = timeString().slice(0, 10);
  const cards = [
    [
      "TỔNG GIÁ TRỊ TỒN KHO",
      money(stock.reduce((sum, p) => sum + p.price * p.stock, 0)),
      "",
    ],
    [
      "CẢNH BÁO SẮP HẾT HÀNG",
      `${stock.filter((p) => getStatus(p) !== "Ổn định").length} sản phẩm`,
      "text-red-700",
    ],
    [
      "BIẾN ĐỘNG TRONG NGÀY",
      `${history.filter((h) => h.time.startsWith(today)).length} phiếu`,
      "text-emerald-700",
    ],
  ];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {cards.map(([label, value, color]) => (
        <div
          key={label}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}

export default InventoryStats;
