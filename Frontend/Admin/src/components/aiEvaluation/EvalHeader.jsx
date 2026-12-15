import { Download } from "lucide-react";

function EvalHeader({
  datasets,
  datasetId,
  onDataset,
  onRun,
  running,
  onExport,
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-slate-500">GỢI Ý AI</p>
        <h1 className="text-2xl font-bold">
          Đánh giá chất lượng mô hình gợi ý
        </h1>
      </div>
      <div className="flex flex-wrap gap-2">
        <select
          value={datasetId}
          onChange={(e) => onDataset(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5"
        >
          {datasets.map((d) => (
            <option key={d.id} value={d.id}>
              Bộ dữ liệu: {d.name} ({d.cases.length} kịch bản)
            </option>
          ))}
        </select>
        <button
          onClick={onRun}
          disabled={running}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
        >
          {running ? "Đang chạy..." : "Chạy đánh giá"}
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5"
        >
          <Download size={15} />
          Xuất báo cáo
        </button>
      </div>
    </div>
  );
}

export default EvalHeader;
