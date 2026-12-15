import { useState } from "react";
import { BASELINE_VERSION } from "../../data/aiEvaluationData";

function EvalCases({ run }) {
  const [onlyFailed, setOnlyFailed] = useState(false);
  const rows = run.cases.filter((c) => !onlyFailed || c.rank !== 1);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6">
        <h2 className="text-lg font-bold">
          Đối chiếu thực tế với kỳ vọng (Phân tích kịch bản chưa đạt)
        </h2>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={onlyFailed}
              onChange={(e) => setOnlyFailed(e.target.checked)}
            />{" "}
            Chỉ hiện chưa đạt
          </label>
          <span>
            So sánh: {run.version} (hiện tại) vs {BASELINE_VERSION}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[
                "KỊCH BẢN KIỂM THỬ",
                "KỲ VỌNG (TOP 1)",
                `THỰC TẾ (${run.version.toUpperCase()})`,
                "KẾT QUẢ",
              ].map((t) => (
                <th key={t} className="p-4">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((c) => {
              const pass = c.rank === 1;
              return (
                <tr key={c.id} className={pass ? "" : "bg-red-50"}>
                  <td className="p-4">
                    {c.id}: {c.name}
                  </td>
                  <td className="p-4">{c.expected}</td>
                  <td className="p-4">
                    {c.actual}
                    {!pass && (
                      <p className="text-xs text-slate-500">
                        {c.rank
                          ? `Sản phẩm kỳ vọng xếp hạng #${c.rank}`
                          : "Sản phẩm kỳ vọng không có trong top 5"}
                      </p>
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${pass ? "bg-emerald-50 text-emerald-700" : "bg-white text-red-700"}`}
                    >
                      {pass ? "Đạt" : "Chưa đạt"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="p-8 text-center text-slate-500">Mọi kịch bản đều đạt.</p>
      )}
    </section>
  );
}

export default EvalCases;
