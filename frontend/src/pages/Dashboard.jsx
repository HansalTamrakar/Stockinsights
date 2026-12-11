import { useState } from "react";

import useAnalytics from "../hooks/useAnalytics";
import { getDashboardAnalytics } from "../services/analyticsService";

import {
  Package,
  Wallet,
  AlertTriangle,
  Activity,
  Download,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import KPICard from "../components/analytics/KPICard";
import ChartCard from "../components/analytics/ChartCard";
import ActivityHeatmap from "../components/analytics/ActivityHeatmap";

import { COLORS, formatCurrency } from "../utils/analyticsPresentation";

const axisStyle = {
  fontSize: 11,
  fill: "#64748b",
};


const lakhFormatter = (value) =>
  `₹${(value / 100000).toFixed(1)}L`;

export default function Dashboard() {
  const [period, setPeriod] = useState("6");
  const [refreshed, setRefreshed] = useState(new Date());
  const result = useAnalytics(getDashboardAnalytics, refreshed);
  const analytics = result?.data;
  const {
    inventory,
    monthlyData,
    categoryData,
    warehouseData,
    productData,
    stockStatusData,
    forecastData,
    fulfillmentData,
    recentTransactions,
    activityHeatmap,
  } = analytics ?? {};
  const data = monthlyData?.slice(-Number(period)) ?? [];


  const exportReport = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(",");

    const rows = data.map((item) =>
      Object.values(item).join(",")
    );

    const csv = [headers, ...rows].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "stocksense-monthly-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };




  const liveValue = (value) =>
    result?.failed ? "Unavailable" : result ? value : "Loading...";

  const kpis = [
    {
  title: "Inventory Value",
  value: liveValue(inventory && formatCurrency(inventory.inventory_value)),
  change: "Live inventory data",
  icon: Wallet,
  color: "#6366f1",
},
{
  title: "Total Products",
  value: liveValue(inventory?.total_products),
  change: "Live product catalogue",
  icon: Package,
  color: "#8b5cf6",
},
{
  title: "Total Stock",
  value: liveValue(inventory?.total_stock),
  change: "Available inventory units",
  icon: Activity,
  color: "#06b6d4",
},
{
  title: "Low Stock Products",
  value: liveValue(inventory?.low_stock_products),
  change: "Replenishment required",
  icon: AlertTriangle,
  color: "#f59e0b",
  negative: true,
},
{
  title: "Out of Stock",
  value: liveValue(inventory?.out_of_stock_products),
  change: "Unavailable products",
  icon: AlertTriangle,
  color: "#ef4444",
  negative: true,
},
  ];

  return (
    <div className="bi-page">

      {/* Dashboard heading */}

      <div className="bi-page-heading">
        <div>
          <span className="bi-eyebrow">
            BUSINESS INTELLIGENCE
          </span>

          <h1>Executive Overview</h1>

          <p>
            Monitor inventory, revenue, warehouse performance
            and operational efficiency.
          </p>
        </div>

        <span className="bi-demo-label">
          Demonstration data
        </span>
      </div>

      {/* Dashboard filters */}

      <div className="bi-toolbar">

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="3">Last 3 months</option>
          <option value="6">Last 6 months</option>
          <option value="12">Full year</option>
        </select>

        <button className="bi-button" onClick={() => setRefreshed(new Date())}>
          <RefreshCw size={16} />
          Refresh Data
        </button>

        <button
          className="bi-button bi-primary"
          onClick={exportReport}
          disabled={!data.length}
        >
          <Download size={16} />
          Export CSV
        </button>

        <span className="bi-refresh-time">
          Viewed: {refreshed.toLocaleTimeString()}
        </span>

      </div>

      {/* KPI cards */}

      <div className="bi-kpi-grid">
        {kpis.map((kpi) => (
          <KPICard key={kpi.title} {...kpi} />
        ))}
      </div>

      {result?.failed && <p role="alert">Unable to load dashboard data. Select Refresh Data to retry.</p>}
      {!result && <p role="status">Loading dashboard data…</p>}
      {analytics && <>
      {/* Analytical charts */}

      <div className="bi-chart-grid">

        {/* 1. Revenue and procurement trend */}

        <ChartCard
          title="Revenue & Procurement"
          subtitle="Monthly financial performance"
          wide
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} />
              <YAxis tick={axisStyle} tickFormatter={lakhFormatter} />
              <Tooltip formatter={formatCurrency} />
              <Legend />

              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#6366f1"
                fill="url(#revenueGradient)"
                strokeWidth={3}
              />

              <Area
                type="monotone"
                dataKey="cost"
                name="Procurement"
                stroke="#06b6d4"
                fill="#06b6d420"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Inventory composition */}

        <ChartCard
          title="Inventory Composition"
          subtitle="Distribution by product category"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                innerRadius="45%"
                outerRadius="75%"
                paddingAngle={4}
              >
                {categoryData.map((item, index) => (
                  <Cell key={item.name} fill={COLORS[index]} />
                ))}
              </Pie>

              <Tooltip formatter={(v) => `${v}%`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Warehouse utilization */}

        <ChartCard
          title="Warehouse Utilization"
          subtitle="Percentage of storage capacity occupied"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={warehouseData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={axisStyle} />
              <YAxis domain={[0, 100]} tick={axisStyle} />
              <Tooltip formatter={(v) => `${v}%`} />

              <Bar dataKey="utilization" radius={[5, 5, 0, 0]}>
                {warehouseData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.utilization > 85 ? "#f59e0b" : "#6366f1"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. Stock movement */}

        <ChartCard
          title="Stock Movement Analysis"
          subtitle="Incoming versus outgoing inventory"
          wide
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} />
              <YAxis tick={axisStyle} />
              <Tooltip />
              <Legend />

              <Bar
                dataKey="stockIn"
                name="Stock In"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="stockOut"
                name="Stock Out"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 5. Top performing products */}

        <ChartCard
          title="Top Performing Products"
          subtitle="Products ranked by revenue"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={lakhFormatter} tick={axisStyle} />
              <YAxis type="category" dataKey="name" width={90} tick={axisStyle} />
              <Tooltip formatter={formatCurrency} />

              <Bar
                dataKey="revenue"
                fill="#6366f1"
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 6. Stock health */}

        <ChartCard
          title="Inventory Health"
          subtitle="Product availability and stock conditions"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stockStatusData}
                dataKey="value"
                nameKey="name"
                innerRadius="45%"
                outerRadius="75%"
                paddingAngle={3}
              >
                {stockStatusData.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={["#10b981", "#f59e0b", "#ef4444", "#6366f1"][index]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 7. Profit analysis */}

        <ChartCard
          title="Revenue & Gross Profit"
          subtitle="Monthly profitability analysis"
          wide
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} />
              <YAxis tickFormatter={lakhFormatter} tick={axisStyle} />
              <Tooltip formatter={formatCurrency} />
              <Legend />

              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#c7d2fe"
                radius={[4, 4, 0, 0]}
              />

              <Line
                type="monotone"
                dataKey="profit"
                name="Gross Profit"
                stroke="#10b981"
                strokeWidth={3}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 8. Activity heatmap */}

        <ChartCard
          title="Transaction Activity Heatmap"
          subtitle="Demonstration activity by day and hour"
          wide
        >
          <ActivityHeatmap activity={activityHeatmap} />
        </ChartCard>

        {/* 9. Demand forecasting */}

        <ChartCard
          title="Demand Forecast"
          subtitle="Illustrative future inventory demand"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} />
              <YAxis tick={axisStyle} />
              <Tooltip />
              <Legend />

              <Line
                type="monotone"
                dataKey="actual"
                name="Actual Demand"
                stroke="#6366f1"
                strokeWidth={3}
              />

              <Line
                type="monotone"
                dataKey="forecast"
                name="Demo Forecast"
                stroke="#f59e0b"
                strokeWidth={3}
                strokeDasharray="6 5"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 10. Fulfillment performance */}

        <ChartCard
          title="Order Fulfillment Rate"
          subtitle="Monthly operational efficiency"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={fulfillmentData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} />
              <YAxis domain={[0, 100]} tick={axisStyle} />
              <Tooltip formatter={(v) => `${v}%`} />

              <Line
                type="monotone"
                dataKey="rate"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>

      {/* Transaction history */}

      <section className="bi-chart-card">

        <div className="bi-chart-header">
          <div>
            <h3>Recent Stock Transactions</h3>
            <p>Latest demonstration inventory movements</p>
          </div>
        </div>

        <div className="bi-table-wrapper">
          <table className="bi-table">

            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Product</th>
                <th>Movement</th>
                <th>Quantity</th>
                <th>Warehouse</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {recentTransactions.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.product}</td>
                  <td>
                    <span className={`bi-status ${item.type.toLowerCase()}`}>
                      {item.type}
                    </span>
                  </td>
                  <td>{item.quantity}</td>
                  <td>{item.warehouse}</td>
                  <td>{item.date}</td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </section>
      </>}

    </div>
  );
}
