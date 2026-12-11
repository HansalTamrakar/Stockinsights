import { useState } from "react";
import { Maximize2, X } from "lucide-react";

export default function ChartCard({
  title,
  subtitle,
  children,
  wide = false,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <section className={`bi-chart-card ${wide ? "bi-wide" : ""}`}>

        <div className="bi-chart-header">
          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>

          <button
            className="bi-icon-button"
            onClick={() => setExpanded(true)}
            title="Expand chart"
          >
            <Maximize2 size={17} />
          </button>
        </div>

        <div className="bi-chart-body">
          {children}
        </div>

      </section>

      {expanded && (
        <div
          className="bi-modal-overlay"
          onClick={() => setExpanded(false)}
        >
          <div
            className="bi-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bi-chart-header">
              <div>
                <h3>{title}</h3>
                <p>{subtitle}</p>
              </div>

              <button
                className="bi-icon-button"
                onClick={() => setExpanded(false)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="bi-expanded-chart">
              {children}
            </div>
          </div>
        </div>
      )}
    </>
  );
}