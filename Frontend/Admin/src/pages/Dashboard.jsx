import { useState } from "react";

import PageHeader from "../components/dashboard/PageHeader";
import StatisticsCards from "../components/dashboard/StatisticsCards";
import RevenueChart from "../components/dashboard/RevenueChart";
import OrderStatus from "../components/dashboard/OrderStatus";
import BestProducts from "../components/dashboard/BestProducts";
import CategoryRevenue from "../components/dashboard/CategoryRevenue";
import QuickActions from "../components/dashboard/QuickActions";

import {
  chartData,
  statistics,
  orderStatuses,
  bestProducts,
  categoryRevenue,
  quickActions,
} from "../data/dashboardData";

function Dashboard() {
  const [timeRange, setTimeRange] = useState("today");

  const currentChartData = chartData[timeRange];

  return (
    <div className="space-y-6">
      {/* TIÊU ĐỀ DASHBOARD */}
      <PageHeader timeRange={timeRange} setTimeRange={setTimeRange} />

      {/* THỐNG KÊ */}
      <StatisticsCards statistics={statistics} />

      {/* BIỂU ĐỒ DOANH THU + TRẠNG THÁI ĐƠN */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* BIỂU ĐỒ DOANH THU */}
        <RevenueChart currentChartData={currentChartData} />

        {/* ĐƠN HÀNG THEO TRẠNG THÁI */}
        <OrderStatus orderStatuses={orderStatuses} />
      </div>

      {/* SẢN PHẨM BÁN CHẠY + DOANH THU DANH MỤC */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* SẢN PHẨM BÁN CHẠY */}
        <BestProducts bestProducts={bestProducts} />

        {/* DOANH THU THEO DANH MỤC */}
        <CategoryRevenue categoryRevenue={categoryRevenue} />
      </div>

      {/* CÁC CÔNG VIỆC CẦN XỬ LÝ */}
      <QuickActions quickActions={quickActions} />
    </div>
  );
}

export default Dashboard;
