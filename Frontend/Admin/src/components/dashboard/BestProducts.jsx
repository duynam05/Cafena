import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function BestProducts({ bestProducts }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-800">
          Sản phẩm bán chạy
        </h2>

        <Link
          to="/products"
          className="flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
        >
          Xem tất cả
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {bestProducts.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3 py-4"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800">
                {item.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
            </div>

            <p className="shrink-0 text-sm font-bold text-slate-700">
              {item.revenue}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BestProducts;
