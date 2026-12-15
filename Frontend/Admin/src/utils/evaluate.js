import { recommend } from "./recommend";
import { CURRENT_VERSION } from "../data/aiEvaluationData";

// Chạy mọi kịch bản của bộ dữ liệu qua hàm gợi ý, rồi so với kỳ vọng
export function runEvaluation(dataset, number) {
  const cases = dataset.cases.map((c) => {
    const start = performance.now();
    const results = recommend(c.input, 5);
    const ms = performance.now() - start;
    const index = results.findIndex((r) => r.product.code === c.expected.code);
    return {
      id: c.id,
      name: c.name,
      expected: c.expected.name,
      ms,
      actual: results[0]?.product.name ?? "(không có sản phẩm trong ngân sách)",
      rank: index === -1 ? null : index + 1, // vị trí của sản phẩm kỳ vọng trong top 5
    };
  });
  const total = cases.length;

  return {
    id: `#RUN-2026-${String(number).padStart(2, "0")}`,
    datasetName: dataset.name,
    version: CURRENT_VERSION,
    time: new Date().toLocaleString("vi-VN"),
    cases,
    metrics: {
      precision:
        (cases.filter((c) => c.rank && c.rank <= 3).length / total) * 100,
      ndcg:
        cases.reduce(
          (sum, c) => sum + (c.rank ? 1 / Math.log2(c.rank + 1) : 0),
          0,
        ) / total,
      passed: cases.filter((c) => c.rank === 1).length,
      total,
      latency: cases.reduce((sum, c) => sum + c.ms, 0) / total,
    },
    baseline: dataset.baseline,
  };
}

export function exportReport(run) {
  const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ["Lần chạy", run.id],
    ["Bộ dữ liệu", run.datasetName],
    ["Phiên bản", run.version],
    ["Thời gian", run.time],
    ["Precision@3", `${run.metrics.precision.toFixed(1)}%`],
    ["NDCG@5", run.metrics.ndcg.toFixed(2)],
    ["Kịch bản đạt", `${run.metrics.passed}/${run.metrics.total}`],
    [],
    ["Kịch bản", "Mô tả", "Kỳ vọng (top 1)", "Thực tế (top 1)", "Kết quả"],
    ...run.cases.map((c) => [
      c.id,
      c.name,
      c.expected,
      c.actual,
      c.rank === 1 ? "Đạt" : "Chưa đạt",
    ]),
  ];
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\n"); // BOM để Excel đọc đúng tiếng Việt
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = `bao-cao-${run.id.slice(1)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
