const fmt = (n, digits) =>
  n.toLocaleString("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

function EvalRuns({ runs, selectedId, onSelect }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <h2 className="p-6 text-lg font-bold">Chỉ số theo lần chạy</h2>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[
                "LẦN CHẠY",
                "THỜI GIAN",
                "BỘ DỮ LIỆU",
                "PHIÊN BẢN",
                "PRECISION@3",
                "NDCG@5",
                "ĐẠT",
              ].map((t) => (
                <th key={t} className="p-4">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {runs.map((r) => (
              <tr
                key={r.id}
                onClick={() => onSelect(r.id)}
                className={`cursor-pointer ${r.id === selectedId ? "bg-emerald-50" : "hover:bg-slate-50"}`}
              >
                <td className="p-4 font-mono">{r.id}</td>
                <td className="p-4">{r.time}</td>
                <td className="p-4">{r.datasetName}</td>
                <td className="p-4">{r.version}</td>
                <td className="p-4 font-mono">
                  {fmt(r.metrics.precision, 1)}%
                </td>
                <td className="p-4 font-mono">{fmt(r.metrics.ndcg, 2)}</td>
                <td className="p-4 font-mono">
                  {r.metrics.passed} / {r.metrics.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default EvalRuns;
