import { useEffect, useState } from "react";
import {
  Package,
  Boxes,
  IndianRupee,
  AlertTriangle,
  RefreshCw
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import api from "../services/api.js";

const COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#0ea5e9",
  "#ec4899",
  "#8b5cf6"
];

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2
});

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [summaryResponse, categoryResponse] =
        await Promise.all([
          api.get("/analytics/summary"),
          api.get("/analytics/categories")
        ]);

      setSummary(summaryResponse.data);
      setCategories(categoryResponse.data);

    } catch (err) {
      console.error(err);
      setError("Unable to load analytics data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-red-600">
        {error}

        <button
          onClick={loadDashboard}
          className="ml-4 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!summary) return null;

  const healthyStock =
    summary.total_products - summary.low_stock_products;

  const healthyPercentage = summary.total_products
    ? (healthyStock / summary.total_products) * 100
    : 0;

  const metrics = [
    {
      title: "Total Products",
      value: summary.total_products,
      icon: Package,
      color: "bg-indigo-50 text-indigo-600"
    },
    {
      title: "Stock Units",
      value: summary.total_units,
      icon: Boxes,
      color: "bg-blue-50 text-blue-600"
    },
    {
      title: "Inventory Value",
      value: currency.format(summary.inventory_value),
      icon: IndianRupee,
      color: "bg-emerald-50 text-emerald-600"
    },
    {
      title: "Low Stock Products",
      value: summary.low_stock_products,
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600"
    }
  ];

  return (
    <div className="space-y-6">

      {/* Dashboard Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Inventory Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor your inventory and business performance.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700"
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>

      {/* KPI Cards */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {metrics.map(({ title, value, icon: Icon, color }) => (

          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >

            <div className="flex items-center justify-between">

              <p className="text-sm font-medium text-slate-500">
                {title}
              </p>

              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>

            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {value}
            </p>

          </div>

        ))}

      </div>

      {/* Analytics Charts */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Bar Chart */}

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-semibold text-slate-900">
            Stock by Category
          </h2>

          <p className="mb-6 text-sm text-slate-500">
            Available inventory across categories
          </p>

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={categories}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis dataKey="category" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="units"
                name="Stock Units"
                radius={[6, 6, 0, 0]}
                fill="#6366f1"
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        {/* Donut Chart */}

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-semibold text-slate-900">
            Inventory Value Distribution
          </h2>

          <p className="mb-6 text-sm text-slate-500">
            Inventory value by product category
          </p>

          <ResponsiveContainer width="100%" height={300}>

            <PieChart>

              <Pie
                data={categories}
                dataKey="value"
                nameKey="category"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
              >

                {categories.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}

              </Pie>

              <Tooltip
                formatter={value => currency.format(value)}
              />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* Stock Health */}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold">
          Stock Health
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Products with healthy and low stock levels
        </p>

        <div className="mt-6 flex justify-between">

          <span className="text-sm font-medium text-slate-600">
            Healthy Stock
          </span>

          <span className="font-bold text-emerald-600">
            {healthyPercentage.toFixed(1)}%
          </span>

        </div>

        <div className="mt-3 h-4 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-700"
            style={{ width: `${healthyPercentage}%` }}
          />

        </div>

        <div className="mt-5 flex flex-wrap gap-6 text-sm">

          <span className="text-emerald-600">
            ● Healthy Stock: {healthyStock}
          </span>

          <span className="text-amber-600">
            ● Low Stock: {summary.low_stock_products}
          </span>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;