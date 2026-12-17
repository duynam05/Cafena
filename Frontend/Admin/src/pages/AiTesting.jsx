import { useState } from "react";
import RecommendForm from "../components/aiTesting/RecommendForm";
import RecommendResults from "../components/aiTesting/RecommendResults";
import ProductAttributes from "../components/aiTesting/ProductAttributes";
import { scenarios } from "../data/aiTestingData";
import { recommend, useMutation } from "../api";
import ApiStatus from "../components/ApiStatus";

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
  const [results, setResults] = useState([]);
  const [method, setMethod] = useState("—");
  const mutation = useMutation();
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
  const run = () => mutation.run(() => recommend(input), ({ strategy, recommendations }) => {
    setMethod(strategy === "fastapi-ml" ? "FastAPI" : "Thuật toán nội bộ");
    setResults(recommendations.map(({ product, matchScore, reasons }) => ({
      product: { code: product.ProductID, name: product.ProductName, price: product.Price,
        type: product.ProductType, roast: product.roastLevel, origin: product.origin,
        flavors: product.flavorNotes, stock: product.Quantity },
      score: matchScore, reason: reasons.join(" · "),
    })));
    setRan(input);
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">GỢI Ý AI</p>
        <h1 className="text-2xl font-bold">Kiểm thử hệ thống gợi ý cà phê</h1>
      </div>

      <ApiStatus mutation={mutation} />
      <fieldset disabled={mutation.busy} className="grid gap-5 xl:grid-cols-[400px_1fr]">
        <RecommendForm
          scenarioId={scenarioId}
          onScenario={pickScenario}
          input={input}
          onChange={changeInput}
          onRun={run}
        />
        <RecommendResults
          results={results}
          method={method}
          outdated={JSON.stringify(input) !== JSON.stringify(ran)}
          onOpen={setReviewing}
        />
      </fieldset>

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
