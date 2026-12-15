import { Plus, Upload } from "lucide-react";
import { columns } from "../../data/productsData";

const button =
  "flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5";

function ProductsHeader({ hidden, onToggleColumn, onImport, onExport, onAdd }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-slate-500">SẢN PHẨM & KHO</p>
        <h1 className="text-2xl font-bold">Danh sách sản phẩm</h1>
        <p className="text-xs text-slate-400">
          Alt+N Thêm · Alt+E Sửa · Del Xóa
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className={button}>
          <Upload size={16} /> Nhập Excel / JSON / XML
          <input
            type="file"
            accept=".xlsx,.xls,.json,.xml"
            className="hidden"
            onChange={(e) => {
              if (e.target.files[0]) onImport(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        <select
          className={button}
          value=""
          onChange={(e) => onExport(e.target.value)}
        >
          <option value="" disabled>
            Xuất dữ liệu
          </option>
          <option value="xlsx">Excel</option>
          <option value="json">JSON</option>
          <option value="xml">XML</option>
        </select>
        <details className="relative">
          <summary className={button}>Ẩn/hiện cột</summary>
          <div className="absolute right-0 z-20 mt-1 w-48 space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
            {columns.map((c) => (
              <label key={c.key} className="flex gap-2">
                <input
                  type="checkbox"
                  checked={!hidden.includes(c.key)}
                  onChange={() => onToggleColumn(c.key)}
                />
                {c.label}
              </label>
            ))}
          </div>
        </details>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white"
        >
          <Plus size={16} /> Thêm sản phẩm
        </button>
      </div>
    </div>
  );
}

export default ProductsHeader;
