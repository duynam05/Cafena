import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

function RevenueChart({ currentChartData }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
      {/* TIÊU ĐỀ BIỂU ĐỒ */}
      <div className="mb-5">
        <h2 className="text-base font-bold text-slate-800">
          Biểu đồ doanh thu
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          So sánh doanh thu thực tế và kỳ trước (triệu đồng)
        </p>
      </div>

      {/* NỘI DUNG BIỂU ĐỒ */}
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={currentChartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="day"
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={{ stroke: "#E2E8F0" }}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "#64748B", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                fontSize: "13px",
              }}
              formatter={(value) => [`${value} triệu đồng`, ""]}
            />

            <Legend
              wrapperStyle={{
                fontSize: "12px",
                paddingTop: "15px",
              }}
            />

            <Line
              type="monotone"
              dataKey="current"
              name="Kỳ này"
              stroke="#059669"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="previous"
              name="Kỳ trước"
              stroke="#3B82F6"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default RevenueChart;
