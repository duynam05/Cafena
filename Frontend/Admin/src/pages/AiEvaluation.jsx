import { useState } from "react";
import EvalHeader from "../components/aiEvaluation/EvalHeader";
import EvalMetrics from "../components/aiEvaluation/EvalMetrics";
import EvalCases from "../components/aiEvaluation/EvalCases";
import EvalRuns from "../components/aiEvaluation/EvalRuns";
import { datasets } from "../data/aiEvaluationData";
import { runEvaluation, exportReport } from "../utils/evaluate";
import { useMutation } from "../api";
import ApiStatus from "../components/ApiStatus";

function AiEvaluation() {
  const [datasetId, setDatasetId] = useState(datasets[0].id);
  const [runs, setRuns] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const mutation = useMutation();

  const selected = runs.find((r) => r.id === selectedId);

  // CHẠY ĐÁNH GIÁ TRÊN BỘ DỮ LIỆU ĐÃ CHỌN
  const run = () => mutation.run(() => runEvaluation(
    datasets.find((dataset) => dataset.id === datasetId), runs.length + 1,
  ), (result) => {
    setRuns((previous) => [result, ...previous]);
    setSelectedId(result.id);
  });

  return (
    <div className="space-y-5">
      <ApiStatus mutation={mutation} />
      <p className="text-sm text-slate-600">Bộ thử mẫu sử dụng mã và tên sản phẩm kỳ vọng. Hãy đối chiếu các sản phẩm này với danh mục trên máy chủ trước khi diễn giải kết quả.</p>
      <EvalHeader
        datasets={datasets}
        datasetId={datasetId}
        onDataset={setDatasetId}
        onRun={run}
        running={mutation.busy}
        onExport={selected ? () => exportReport(selected) : undefined}
      />
      {selected && <>
        <EvalMetrics run={selected} />
        <EvalCases key={selected.id} run={selected} />
      </>}
      <EvalRuns runs={runs} selectedId={selectedId} onSelect={setSelectedId} />
    </div>
  );
}

export default AiEvaluation;
