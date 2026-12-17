import { Plus as ActionPlus } from "lucide-react";
import { Upload, Columns3, Download } from "lucide-react";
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
        <label className={button} data-admin-action="" title="Nhập Excel / JSON / XML">
          <Upload size={18} aria-hidden="true" />
          <input
            type="file"
            accept=".xlsx,.xls,.json,.xml"
            className="sr-only"
            aria-label="Nhập Excel / JSON / XML"
            onChange={(e) => {
              if (e.target.files[0]) onImport(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
        <details className="relative">
          <summary className={button} data-admin-action="" title="Xuất dữ liệu" aria-label="Xuất dữ liệu">
            <Download size={18} aria-hidden="true" />
          </summary>
          <div className="absolute right-0 z-20 mt-1 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
            {["xlsx", "json", "xml"].map((format) => (
              <button key={format} type="button" className="admin-hover block w-full rounded px-3 py-1 text-left"
                onClick={(event) => {
                  event.currentTarget.closest("details").open = false;
                  onExport(format);
                }}>
                {format === "xlsx" ? "Excel" : format.toUpperCase()}
              </button>
            ))}
          </div>
        </details>
        <details className="relative">
          <summary className={button} data-admin-action="" title="Ẩn/hiện cột" aria-label="Ẩn/hiện cột">
            <Columns3 size={18} aria-hidden="true" />
          </summary>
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
         data-admin-action="" aria-label={"Thêm sản phẩm"} title={"Thêm sản phẩm"}><ActionPlus size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export default ProductsHeader;
