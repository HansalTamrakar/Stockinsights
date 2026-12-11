export default function ActivityHeatmap({ activity: { hours, days } }) {
  return (
    <div className="bi-heatmap-container">

      <div className="bi-heatmap">

        <div />

        {hours.map((hour) => (
          <span key={hour} className="bi-heatmap-label">
            {hour}
          </span>
        ))}

        {days.map(({ day, counts }) => (
          <div className="bi-heatmap-row" key={day}>

            <span className="bi-heatmap-label">
              {day}
            </span>

            {counts.map((value, index) => (
                <div
                  key={hours[index]}
                  className="bi-heatmap-cell"
                  title={`${day} ${hours[index]}: ${value} transactions`}
                  style={{
                    backgroundColor:
                      `rgba(99, 102, 241, ${0.1 + value / 112})`,
                  }}
                />
            ))}

          </div>
        ))}

      </div>

      <div className="bi-heatmap-legend">
        <span>Low activity</span>

        {[0.15, 0.35, 0.55, 0.75, 1].map((opacity) => (
          <div
            key={opacity}
            style={{
              backgroundColor: `rgba(99,102,241,${opacity})`,
            }}
          />
        ))}

        <span>High activity</span>
      </div>

    </div>
  );
}
