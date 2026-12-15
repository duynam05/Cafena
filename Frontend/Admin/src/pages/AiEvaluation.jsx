import { useState } from "react";
import EvalHeader from "../components/aiEvaluation/EvalHeader";
import EvalMetrics from "../components/aiEvaluation/EvalMetrics";
import EvalCases from "../components/aiEvaluation/EvalCases";
import EvalRuns from "../components/aiEvaluation/EvalRuns";
import { datasets } from "../data/aiEvaluationData";
import { runEvaluation, exportReport } from "../utils/evaluate";

function AiEvaluation() {
  const [datasetId, setDatasetId] = useState(datasets[0].id);
  const [runs, setRuns] = useState(() => [runEvaluation(datasets[0], 1)]);
  const [selectedId, setSelectedId] = useState(runs[0].id);
  const [running, setRunning] = useState(false);

  const selected = runs.find((r) => r.id === selectedId);

  // CHẠY ĐÁNH GIÁ TRÊN BỘ DỮ LIỆU ĐÃ CHỌN
  const run = () => {
    setRunning(true);
    setTimeout(() => {
      const result = runEvaluation(
        datasets.find((d) => d.id === datasetId),
        runs.length + 1,
      );
      setRuns([result, ...runs]);
      setSelectedId(result.id);
      setRunning(false);
    }, 600); // chờ ngắn cho giống việc chạy thật
  };

  return (
    <div className="space-y-5">
      <EvalHeader
        datasets={datasets}
        datasetId={datasetId}
        onDataset={setDatasetId}
        onRun={run}
        running={running}
        onExport={() => exportReport(selected)}
      />
      <EvalMetrics run={selected} />
      <EvalCases key={selected.id} run={selected} />
      <EvalRuns runs={runs} selectedId={selectedId} onSelect={setSelectedId} />
    </div>
  );
}

export default AiEvaluation;
