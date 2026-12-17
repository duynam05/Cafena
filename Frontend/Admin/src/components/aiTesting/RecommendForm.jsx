import { RefreshCw as ActionRefreshCw } from "lucide-react";

import { coffeeTypes, roastLevels, scenarios } from "../../data/aiTestingData";

function RecommendForm({ scenarioId, onScenario, input, onChange, onRun }) {
  const box =
    "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5";
  const set = (key) => (e) => onChange({ ...input, [key]: e.target.value });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onRun();
      }}
      className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-lg font-bold">Điều kiện đầu vào</h2>
      <label className="block">
        Kịch bản mẫu
        <select
          value={scenarioId}
          onChange={(e) => onScenario(e.target.value)}
          className={box}
        >
          <option value="custom">Tùy chỉnh</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Loại cà phê
        <select value={input.type} onChange={set("type")} className={box}>
          {coffeeTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Độ rang
        <select value={input.roast} onChange={set("roast")} className={box}>
          {roastLevels.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Hương vị mong muốn
        <input
          value={input.flavors}
          onChange={set("flavors")}
          placeholder="Ví dụ: Hoa nhài, cam chanh, hậu ngọt"
          className={box}
        />
      </label>
      <label className="block">
        Ngân sách tối đa (đ, 0 = không giới hạn)
        <input
          type="number"
          min="0"
          step="10000"
          value={input.budget}
          onChange={(e) =>
            onChange({ ...input, budget: Math.max(0, Number(e.target.value)) })
          }
          className={`${box} font-mono`}
        />
      </label>
      <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 py-2.5 font-semibold text-white" data-admin-action="" aria-label={"Chạy lại gợi ý"} title={"Chạy lại gợi ý"}><ActionRefreshCw size={18} aria-hidden="true" /></button>
    </form>
  );
}

export default RecommendForm;
