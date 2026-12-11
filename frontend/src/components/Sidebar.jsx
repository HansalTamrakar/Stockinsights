import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Package,
  ArrowLeftRight,
  Warehouse,
  Truck,
  ShoppingCart,
  Database,
  Workflow,
  ShieldCheck,
  BrainCircuit,
  FileBarChart,
  Layers3,
  Settings,
} from "lucide-react";

const navigation = [
  {
    title: "BUSINESS INTELLIGENCE",
    items: [
      { name: "Executive Overview", path: "/", icon: LayoutDashboard },
      { name: "Advanced Analytics", path: "/analytics", icon: ChartNoAxesCombined },
      { name: "Business Reports", icon: FileBarChart },
      { name: "Demand Forecasting", icon: BrainCircuit },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { name: "Products", path: "/products", icon: Package },
      { name: "Stock Movements", icon: ArrowLeftRight },
      { name: "Warehouses", icon: Warehouse },
      { name: "Suppliers", icon: Truck },
      { name: "Sales & Orders", icon: ShoppingCart },
    ],
  },
  {
    title: "DATA ENGINEERING",
    items: [
      { name: "Data Sources", icon: Database },
      { name: "ETL Pipelines", icon: Workflow },
      { name: "Data Lakehouse", icon: Layers3 },
      { name: "Data Quality", icon: ShieldCheck },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { name: "Settings", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="bi-sidebar">

      <div className="bi-brand">
        <div className="bi-brand-icon">
          <Layers3 size={26} />
        </div>

        <div>
          <h2>StockSense</h2>
          <span>Intelligence Platform</span>
        </div>
      </div>

      <nav className="bi-navigation">

        {navigation.map((group) => (
          <div key={group.title} className="bi-nav-group">

            <p>{group.title}</p>

            {group.items.map((item) => {
              const Icon = item.icon;

              return item.path ? (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `bi-nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              ) : (
                <div
                  key={item.name}
                  className="bi-nav-link bi-nav-disabled"
                  title="Planned for an upcoming module"
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                  <small>Soon</small>
                </div>
              );
            })}

          </div>
        ))}

      </nav>

      <div className="bi-sidebar-footer">
        StockSense Enterprise
        <span>Development version 0.4</span>
      </div>

    </aside>
  );
}