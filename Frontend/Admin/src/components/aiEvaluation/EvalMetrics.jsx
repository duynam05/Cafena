import { BASELINE_VERSION } from "../../data/aiEvaluationData";

const fmt = (n, digits) =>
  n.toLocaleString("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

function EvalMetrics({ run }) {
  const { metrics: m, baseline } = run;
  const delta = m.precision - baseline.precision;
  const failed = m.total - m.passed;
  const cards = [
    [
      "PRECISION@3",
      `${fmt(m.precision, 1)}%`,
      `${delta >= 0 ? "▲ +" : "▼ "}${fmt(delta, 1)}% so với ${BASELINE_VERSION}`,
      delta >= 0 ? "text-emerald-700" : "text-red-600",
      "text-emerald-700",
    ],
    [
      "NDCG@5",
      fmt(m.ndcg, 2),
      `${BASELINE_VERSION} đạt ${fmt(baseline.ndcg, 2)}`,
      "text-slate-500",
      "",
    ],
    [
      "KỊCH BẢN ĐẠT CHUẨN",
      `${m.passed} / ${m.total}`,
      failed ? `${failed} kịch bản chưa đạt` : "Tất cả đều đạt",
      failed ? "text-red-600" : "text-emerald-700",
      "",
    ],
    [
      "ĐỘ TRỄ TRUNG BÌNH",
      `${fmt(m.latency, 2)} ms`,
      `Lần chạy ${run.id}`,
      "text-slate-500",
      "",
    ],
  ];

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, note, noteColor, valueColor]) => (
        <div
          key={label}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className={`mt-1 text-2xl font-bold ${valueColor}`}>{value}</p>
          <p className={`mt-1 text-xs ${noteColor}`}>{note}</p>
        </div>
      ))}
    </div>
  );
}

export default EvalMetrics;
