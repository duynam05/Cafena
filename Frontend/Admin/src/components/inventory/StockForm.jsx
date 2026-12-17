import { Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { types } from "../../data/inventoryData";

// Page truyền key theo sản phẩm nên form tự làm mới khi đổi sản phẩm
function StockForm({ product, type, onType, recent, onSave, busy }) {
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const box = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2";

  const number = Number(quantity);
  const after =
    type === "adjust"
      ? number
      : product.stock + (type === "in" ? number : -number);
  let error = "";
  if (quantity !== "") {
    if (
      !Number.isInteger(number) ||
      number < 0 ||
      (type !== "adjust" && number === 0)
    )
      error = "Số lượng không hợp lệ.";
    else if (after < 0) error = "Số lượng xuất lớn hơn tồn kho.";
  }
  const ready = quantity !== "" && !error && (type !== "adjust" || note.trim());

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    if (busy) return;
    const saved = await onSave({ type, change: after - product.stock, after, note: note.trim() });
    if (!saved) return;
    setQuantity("");
    setNote("");
  };

  return (
    <form
      onSubmit={submit}
      className="h-fit space-y-3 rounded-xl border border-slate-200 bg-white p-5"
    >
      <h2 className="text-lg font-bold">Điều chỉnh tồn kho</h2>
      <p>
        {product.name} (Hiện tại: {product.stock})
      </p>
      <div className="grid grid-cols-2 gap-3">
        <label>
          Loại phiếu
          <select
            value={type}
            onChange={(e) => onType(e.target.value)}
            className={box}
          >
            {Object.entries(types).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          {type === "adjust" ? "Số tồn mới" : "Số lượng"}
          <input
            id="stock-quantity"
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={box}
          />
        </label>
      </div>
      <label className="block">
        {type === "adjust" ? "Lý do (bắt buộc)" : "Ghi chú / mã đơn / NCC"}
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={box}
        />
      </label>
      <p className="flex justify-between rounded-lg bg-emerald-50 p-4">
        Tồn dự kiến sau lưu:
        <b className="text-lg text-emerald-700">
          {quantity === "" || error ? product.stock : after} gói
        </b>
      </p>
      {error && <p className="text-red-600">{error}</p>}
      <button
        disabled={!ready || busy}
        className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white disabled:opacity-40"
       data-admin-action="" aria-label={"Lưu biến động kho"} title={"Lưu biến động kho"}><ActionSave size={18} aria-hidden="true" /></button>
      <div className="border-t border-slate-200 pt-3 text-slate-500">
        <h3 className="text-xs font-semibold">LỊCH SỬ BIẾN ĐỘNG GẦN ĐÂY</h3>
        {recent.map((h) => (
          <p key={h.id} className="mt-2">
            {types[h.type]} {h.change > 0 && "+"}
            {h.change} gói ({h.note || "không ghi chú"}), {h.user},{" "}
            {h.time.slice(0, 16)}
          </p>
        ))}
        {!recent.length && <p className="mt-2">Chưa có biến động.</p>}
      </div>
    </form>
  );
}

export default StockForm;
