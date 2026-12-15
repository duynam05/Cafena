import { useState } from "react";
import RecommendForm from "../components/aiTesting/RecommendForm";
import RecommendResults from "../components/aiTesting/RecommendResults";
import ProductAttributes from "../components/aiTesting/ProductAttributes";
import { scenarios, METHOD } from "../data/aiTestingData";
import { recommend } from "../utils/recommend";

const toInput = ({ type, roast, flavors, budget }) => ({
  type,
  roast,
  flavors,
  budget,
});

function AiTesting() {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [input, setInput] = useState(toInput(scenarios[0]));
  const [ran, setRan] = useState(toInput(scenarios[0])); // điều kiện của lần chạy gần nhất
  const [results, setResults] = useState(() =>
    recommend(toInput(scenarios[0])),
  );
  const [reviewing, setReviewing] = useState(null);

  // CHỌN KỊCH BẢN MẪU VÀ CHẠY LẠI
  const pickScenario = (id) => {
    setScenarioId(id);
    const scenario = scenarios.find((s) => String(s.id) === id);
    if (scenario) setInput(toInput(scenario));
  };
  const changeInput = (value) => {
    setInput(value);
    setScenarioId("custom"); // sửa tay thì không còn là kịch bản mẫu
  };
  const run = () => {
    setResults(recommend(input));
    setRan(input);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">GỢI Ý AI</p>
        <h1 className="text-2xl font-bold">Kiểm thử hệ thống gợi ý cà phê</h1>
      </div>

      <div className="grid gap-5 xl:grid-cols-[400px_1fr]">
        <RecommendForm
          scenarioId={scenarioId}
          onScenario={pickScenario}
          input={input}
          onChange={changeInput}
          onRun={run}
        />
        <RecommendResults
          results={results}
          method={METHOD}
          outdated={JSON.stringify(input) !== JSON.stringify(ran)}
          onOpen={setReviewing}
        />
      </div>

      {reviewing && (
        <ProductAttributes
          result={reviewing}
          onClose={() => setReviewing(null)}
        />
      )}
    </div>
  );
}

export default AiTesting;
