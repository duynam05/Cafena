import { useState } from "react";
import InventoryHeader from "../components/inventory/InventoryHeader";
import InventoryStats from "../components/inventory/InventoryStats";
import InventoryTable from "../components/inventory/InventoryTable";
import StockForm from "../components/inventory/StockForm";
import StockHistory from "../components/inventory/StockHistory";
import {
  initialStock,
  initialHistory,
  currentUser,
  timeString,
} from "../data/inventoryData";

function Inventory() {
  const [stock, setStock] = useState(initialStock);
  const [history, setHistory] = useState(initialHistory);
  const [selectedCode, setSelectedCode] = useState(initialStock[0].code);
  const [type, setType] = useState("in");

  const selected = stock.find((p) => p.code === selectedCode);
  const recent = history.filter((h) => h.code === selectedCode).slice(0, 3);

  // Nút Nhập / Xuất trên đầu trang: chọn loại phiếu và đưa con trỏ vào ô số lượng
  const pickType = (value) => {
    setType(value);
    document.getElementById("stock-quantity").focus();
  };

  // LƯU BIẾN ĐỘNG KHO
  const save = (change) => {
    setStock(
      stock.map((p) =>
        p.code === selectedCode ? { ...p, stock: change.after } : p,
      ),
    );
    setHistory([
      {
        ...change,
        id: Date.now(),
        code: selectedCode,
        user: currentUser,
        time: timeString(),
      },
      ...history,
    ]);
  };

  return (
    <div className="space-y-5">
      <InventoryHeader onPick={pickType} />
      <InventoryStats stock={stock} history={history} />

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <InventoryTable
          stock={stock}
          selectedCode={selectedCode}
          onSelect={setSelectedCode}
        />
        <StockForm
          key={selectedCode}
          product={selected}
          type={type}
          onType={setType}
          recent={recent}
          onSave={save}
        />
      </div>

      <StockHistory history={history} stock={stock} />
    </div>
  );
}

export default Inventory;
