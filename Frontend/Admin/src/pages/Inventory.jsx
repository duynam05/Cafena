import { all, request, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";
import { useState } from "react";
import InventoryHeader from "../components/inventory/InventoryHeader";
import InventoryStats from "../components/inventory/InventoryStats";
import InventoryTable from "../components/inventory/InventoryTable";
import StockForm from "../components/inventory/StockForm";
import StockHistory from "../components/inventory/StockHistory";
const types = { in: "IMPORT", out: "EXPORT", adjust: "ADJUSTMENT" };
const logTypes = { IMPORT: "in", EXPORT: "out", ADJUSTMENT: "adjust", ORDER_DEDUCT: "out", ORDER_RESTORE: "in" };
const fmt = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

function Inventory() {
  const resource = useResource(async () => {
    const [overview, logs] = await Promise.all([request("/inventory/overview"), all("/inventory/logs")]);
    return {
      stock: overview.products.map((p) => ({ code: p.ProductID, name: p.ProductName,
        stock: p.Quantity, unit: p.Unit, price: p.Price, category: p.ProductType, threshold: 10 })),
      history: logs.map((log) => ({ id: log.id, code: log.productId, type: logTypes[log.type],
        change: log.quantity, after: log.balanceAfter, note: log.reason, user: log.createdBy?.fullName || "Hệ thống",
        date: new Date(log.createdAt).toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }),
        time: fmt.format(new Date(log.createdAt)) })),
    };
  });
  const mutation = useMutation(resource.reload);
  const { stock = [], history = [] } = resource.data || {};
  const [selectedCode, setSelectedCode] = useState(null);
  const [type, setType] = useState("in");

  const selected = stock.find((p) => p.code === selectedCode) || stock[0];
  const recent = history.filter((h) => h.code === selected?.code).slice(0, 3);

  // Nút Nhập / Xuất trên đầu trang: chọn loại phiếu và đưa con trỏ vào ô số lượng
  const pickType = (value) => {
    setType(value);
    document.getElementById("stock-quantity")?.focus();
  };

  const save = (change) => mutation.run(() => request("/inventory/adjust", "POST", {
    productId: selected.code, type: types[change.type], quantity: change.change, reason: change.note,
  }));

  return (
    <div className="space-y-5">
      <ApiStatus resource={resource} mutation={mutation} />
      <InventoryHeader onPick={pickType} />
      <InventoryStats stock={stock} history={history} />

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <InventoryTable
          stock={stock}
          selectedCode={selected?.code}
          onSelect={setSelectedCode}
        />
        {selected && <StockForm
          key={selected.code}
          product={selected}
          type={type}
          onType={setType}
          recent={recent}
          onSave={save}
          busy={mutation.busy}
        />}
      </div>

      <StockHistory history={history} stock={stock} />
    </div>
  );
}

export default Inventory;
