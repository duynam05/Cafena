import { roastLevels } from "../../data/aiTestingData";

function ProductAttributes({ result, onClose }) {
  const { product: p, parts, score } = result;
  const rows = [
    ["Mã sản phẩm", p.code],
    ["Loại cà phê", p.type],
    ["Độ rang", roastLevels.find((r) => r.value === p.roast).label],
    ["Vùng trồng", p.origin],
    ["Sơ chế", p.process],
    ["Hương vị", p.flavors.join(", ")],
    ["Giá bán", `${p.price.toLocaleString("vi-VN")} đ`],
  ];
  const breakdown = [
    ["Loại cà phê", parts.type, 40],
    ["Độ rang", parts.roast, 30],
    ["Hương vị", parts.flavor, 30],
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
          {breakdown.map(([label, got, max]) => (
            <div key={label} className="mt-2">
              <p className="flex justify-between">
                <span>{label}</span>
                <span className="font-mono">
                  {got}/{max}
                </span>
              </p>
              <div className="h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-emerald-600"
                  style={{ width: `${(got / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="text-right">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductAttributes;
