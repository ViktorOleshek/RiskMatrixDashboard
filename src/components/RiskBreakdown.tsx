import { getRiskLevelCounts } from '../data/risks';
import './RiskBreakdown.css';

export function RiskBreakdown() {
  const riskLevels = getRiskLevelCounts();
  const categories = Object.keys(riskLevels).sort();

  return (
    <div className="risk-breakdown-container">
      <h2>Risk breakdown</h2>
      <div className="breakdown-chart">
        {categories.map(category => {
          const counts = riskLevels[category];
          const total = counts.low + counts.medium + counts.high;
          
          return (
            <div key={category} className="breakdown-row">
              <div className="category-label">{category}</div>
              <div className="bar-container">
                {counts.low > 0 && (
                  <div
                    className="bar-segment low"
                    style={{ width: `${(counts.low / total) * 100}%` }}
                    title={`Low: ${counts.low}`}
                  >
                    <span className="segment-label">{counts.low}</span>
                  </div>
                )}
                {counts.medium > 0 && (
                  <div
                    className="bar-segment medium"
                    style={{ width: `${(counts.medium / total) * 100}%` }}
                    title={`Medium: ${counts.medium}`}
                  >
                    <span className="segment-label">{counts.medium}</span>
                  </div>
                )}
                {counts.high > 0 && (
                  <div
                    className="bar-segment high"
                    style={{ width: `${(counts.high / total) * 100}%` }}
                    title={`High: ${counts.high}`}
                  >
                    <span className="segment-label">{counts.high}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="breakdown-legend">
        <div className="legend-item">
          <div className="legend-color low"></div>
          <span>Low</span>
        </div>
        <div className="legend-item">
          <div className="legend-color medium"></div>
          <span>Medium</span>
        </div>
        <div className="legend-item">
          <div className="legend-color high"></div>
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
