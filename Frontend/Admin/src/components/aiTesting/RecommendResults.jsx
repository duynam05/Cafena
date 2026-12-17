import { Eye as ActionEye } from "lucide-react";
const percent = (n) =>
  `${n.toLocaleString("vi-VN", { minimumFractionDigits: 1 })}%`;

function RecommendResults({ results, method, outdated, onOpen }) {
  return (
    <section className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6">
        <h2 className="text-lg font-bold">Kết quả xếp hạng gợi ý</h2>
        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs text-violet-700">
          Phương thức: {method}
        </span>
      </div>
      {outdated && (
        <p className="border-t border-slate-200 bg-amber-50 px-6 py-2 text-amber-700">
          Điều kiện đã thay đổi, bấm "Chạy lại gợi ý" để cập nhật kết quả.
        </p>
      )}
      <div className="divide-y divide-slate-200 border-t border-slate-200">
        {results.map((r, i) => (
          <div
            key={r.product.code}
            className="flex flex-wrap items-center justify-between gap-4 p-6"
          >
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${i === 0 ? "bg-emerald-700" : "bg-slate-500"}`}
                >
                  #{i + 1}
                </span>
                <b>{r.product.name}</b>
                <span className="font-mono text-xs text-slate-500">
                  {r.product.price.toLocaleString("vi-VN")} đ
                </span>
              </p>
              <p className="mt-1 text-slate-500">Lý do: {r.reason}</p>
            </div>
            <span
              className={`text-xl font-bold ${i === 0 ? "text-emerald-700" : "text-blue-600"}`}
            >
              {percent(r.score)}
            </span>
            <button
              onClick={() => onOpen(r)}
              className="rounded-lg border border-slate-200 px-4 py-2"
             data-admin-action="" aria-label={"Rà soát thuộc tính"} title={"Rà soát thuộc tính"}><ActionEye size={18} aria-hidden="true" /></button>
          </div>
        ))}
      </div>
      {!results.length && (
        <p className="border-t border-slate-200 p-8 text-center text-slate-500">
          Chưa có kết quả gợi ý.
        </p>
      )}
    </section>
  );
}

export default RecommendResults;
