import { X as ActionX } from "lucide-react";
function ProductAttributes({ result, onClose }) {
  const { product: p, reason, score } = result;
  const rows = [
    ["Mã sản phẩm", p.code],
    ["Loại cà phê", p.type],
    ["Độ rang", p.roast],
    ["Vùng trồng", p.origin],
    ["Hương vị", p.flavors],
    ["Tồn kho", p.stock],
    ["Giá bán", p.price.toLocaleString("vi-VN") + " đ"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-full w-full max-w-md space-y-4 overflow-y-auto rounded-xl bg-white p-6">
        <h2 className="text-lg font-bold">{p.name}</h2>
        <dl className="space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-slate-200 pt-3">
          <h3 className="text-xs font-semibold text-slate-500">
            CHI TIẾT ĐIỂM ({score}/100)
          </h3>
          <p className="mt-2 text-sm">{reason}</p>
        </div>
        <div className="text-right">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Đóng"} title={"Đóng"}><ActionX size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}

export default ProductAttributes;
