import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Treemap,
  CartesianGrid,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  Legend,
} from "recharts";

import ChartCard from "../components/analytics/ChartCard";

import useAnalytics from "../hooks/useAnalytics";
import { getAdvancedAnalytics } from "../services/analyticsService";
import { formatCurrency } from "../utils/analyticsPresentation";

export default function Analytics() {
  const [attempt, setAttempt] = useState(0);
  const result = useAnalytics(getAdvancedAnalytics, attempt);
  const { supplierData, inventoryAgeData, abcData, productData, warehouseData } = result?.data ?? {};

  return (
    <div className="bi-page">

      <div className="bi-page-heading">
        <div>
          <span className="bi-eyebrow">
            ADVANCED BUSINESS INTELLIGENCE
          </span>

          <h1>Inventory Analytics</h1>

          <p>
            Investigate supplier performance, stock aging,
            product profitability and warehouse efficiency.
          </p>
        </div>

        <span className="bi-demo-label">
          Demonstration data
        </span>
      </div>

      {!result && <p role="status">Loading analytics data…</p>}
      {result?.failed && (
        <div>
          <p role="alert">Unable to load analytics data.</p>
          <button className="bi-button" onClick={() => setAttempt((current) => current + 1)}>
            Retry
          </button>
        </div>
      )}
      {result?.data && <div className="bi-chart-grid">

        {/* 1. Supplier performance */}

        <ChartCard
          title="Supplier Performance"
          subtitle="On-time delivery and quality scores"
          wide
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={supplierData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />

              <Bar
                dataKey="onTime"
                name="On-Time Delivery %"
                fill="#6366f1"
              />

              <Bar
                dataKey="quality"
                name="Quality Score %"
                fill="#10b981"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Supplier lead time */}

        <ChartCard
          title="Supplier Lead Time"
          subtitle="Average procurement time in days"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={supplierData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={85} />
              <Tooltip />

              <Bar
                dataKey="leadTime"
                name="Lead Time (Days)"
                fill="#f59e0b"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Inventory aging */}

        <ChartCard
          title="Inventory Aging"
          subtitle="Identify slow-moving and aging stock"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={inventoryAgeData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="age" fontSize={10} />
              <YAxis />
              <Tooltip />

              <Bar
                dataKey="units"
                fill="#06b6d4"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. ABC analysis */}

        <ChartCard
          title="ABC Inventory Classification"
          subtitle="Product share versus revenue contribution"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={abcData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend />

              <Bar
                dataKey="products"
                name="Product Share"
                fill="#6366f1"
              />

              <Bar
                dataKey="revenue"
                name="Revenue Share"
                fill="#10b981"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 5. Product profitability */}

        <ChartCard
          title="Product Profitability"
          subtitle="Sales quantity versus profit margin"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                type="number"
                dataKey="quantity"
                name="Units Sold"
              />

              <YAxis
                type="number"
                dataKey="margin"
                name="Margin"
                unit="%"
              />

              <ZAxis
                type="number"
                dataKey="revenue"
                name="Revenue"
                range={[80, 500]}
              />

              <Tooltip cursor={{ strokeDasharray: "3 3" }} />

              <Scatter
                name="Products"
                data={productData}
                fill="#8b5cf6"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 6. Supplier radar chart */}

        <ChartCard
          title="Supplier Reliability"
          subtitle="Comparative supplier performance"
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={supplierData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="name" fontSize={11} />
              <PolarRadiusAxis domain={[0, 100]} />

              <Radar
                name="On-Time Delivery"
                dataKey="onTime"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.3}
              />

              <Radar
                name="Quality"
                dataKey="quality"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.2}
              />

              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 7. Product revenue treemap */}

        <ChartCard
          title="Revenue Concentration"
          subtitle="Relative contribution of major products"
        >
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={productData}
              dataKey="revenue"
              nameKey="name"
              stroke="#ffffff"
              fill="#6366f1"
            >
              <Tooltip formatter={formatCurrency} />
            </Treemap>
          </ResponsiveContainer>
        </ChartCard>

        {/* 8. Warehouse capacity */}

        <ChartCard
          title="Warehouse Capacity Analysis"
          subtitle="Occupied versus available storage"
          wide
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={warehouseData.map((item) => ({
                ...item,
                available: item.capacity - item.occupied,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />

              <Bar
                dataKey="occupied"
                name="Occupied Capacity"
                stackId="capacity"
                fill="#6366f1"
              />

              <Bar
                dataKey="available"
                name="Available Capacity"
                stackId="capacity"
                fill="#c7d2fe"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>}

    </div>
  );
}
