import { X as ActionX, FolderInput as ActionFolderInput } from "lucide-react";
import { useState } from "react";

function AssignModal({ products, onSave, onClose, errorMessage }) {
  const [search, setSearch] = useState("");
  const [checked, setChecked] = useState([]);
  const keyword = search.trim().toLowerCase();
  const shown = products.filter((p) =>
    `${p.code} ${p.name}`.toLowerCase().includes(keyword),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md space-y-3 rounded-xl bg-white p-6">
        <h2 className="text-lg font-bold">Gán sản phẩm vào danh mục</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm mã hoặc tên..."
          className="w-full rounded-lg border border-slate-200 px-3 py-2"
        />
        <div className="max-h-72 space-y-2 overflow-y-auto">
          {shown.map((p) => (
            <label key={p.code} className="flex gap-3">
              <input
                type="checkbox"
                checked={checked.includes(p.code)}
                onChange={(e) =>
                  setChecked(
                    e.target.checked
                      ? [...checked, p.code]
                      : checked.filter((c) => c !== p.code),
                  )
                }
              />
              {p.code} · {p.name}
              {p.categoryId === null && " (chưa phân loại)"}
            </label>
          ))}
        </div>
        {errorMessage && <p role="alert" className="text-red-600">{errorMessage}</p>}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Hủy"} title={"Hủy"}><ActionX size={18} aria-hidden="true" /></button>
          <button
            onClick={() => onSave(checked)}
            disabled={!checked.length}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-40"
           data-admin-action="" aria-label={"Gán " + checked.length + " sản phẩm"} title={"Gán " + checked.length + " sản phẩm"}><ActionFolderInput size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}

export default AssignModal;
