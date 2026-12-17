function OrderStatus({ orderStatuses }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-slate-800">
        Đơn theo trạng thái
      </h2>

      <p className="mt-1 text-sm text-slate-500">Phân bố 1.248 đơn trong kỳ</p>

      <div className="mt-8 space-y-7">
        {orderStatuses.map((item) => (
          <div key={item.name}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">{item.name}</span>

              <span className="text-slate-500">
                {item.value} ({item.percent}%)
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${item.color}`}
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderStatus;
