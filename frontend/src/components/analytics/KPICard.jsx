import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function KPICard({
  title,
  value,
  change,
  icon: Icon,
  color = "#6366f1",
  negative = false,
}) {
  return (
    <div className="bi-kpi-card">

      <div className="bi-kpi-header">
        <span>{title}</span>

        <div
          className="bi-kpi-icon"
          style={{
            color: color,
            backgroundColor: `${color}18`,
          }}
        >
          {Icon && <Icon size={21} />}
        </div>
      </div>

      <h2>{value}</h2>

      <div className={`bi-kpi-change ${negative ? "negative" : "positive"}`}>

        {negative
          ? <ArrowDownRight size={15} />
          : <ArrowUpRight size={15} />
        }

        <span>{change}</span>

      </div>

    </div>
  );
}