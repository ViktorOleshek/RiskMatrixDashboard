import { getRiskLevelCounts } from '../data/risks';
import './RiskBreakdown.css';

export function RiskBreakdown() {
  const riskLevels = getRiskLevelCounts();
  const categories = Object.keys(riskLevels).sort();
  
  // Calculate max total to scale the bars (0-20 scale)
  const maxTotal = 20;

  return (
    <div className="risk-breakdown-container">
      <h2>Risk breakdown</h2>
      <div className="breakdown-chart">
        <div className="chart-grid">
          {categories.map(category => {
            const counts = riskLevels[category];
            
            return (
              <div key={category} className="breakdown-row">
                <div className="category-label">{category}</div>
                <div className="bar-container" style={{ maxWidth: `${(maxTotal / maxTotal) * 100}%` }}>
                  {counts.low > 0 && (
                    <div
                      className="bar-segment low"
                      style={{ width: `${(counts.low / maxTotal) * 100}%` }}
                      title={`Low: ${counts.low}`}
                    >
                      <span className="segment-label">{counts.low}</span>
                    </div>
                  )}
                  {counts.medium > 0 && (
                    <div
                      className="bar-segment medium"
                      style={{ width: `${(counts.medium / maxTotal) * 100}%` }}
                      title={`Medium: ${counts.medium}`}
                    >
                      <span className="segment-label">{counts.medium}</span>
                    </div>
                  )}
                  {counts.high > 0 && (
                    <div
                      className="bar-segment high"
                      style={{ width: `${(counts.high / maxTotal) * 100}%` }}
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
        <div className="chart-axis">
          {[0, 5, 10, 15, 20].map(value => {
            // Calculate position: bars span from 150px (category label width + gap)
            // Each bar is 100% width, so we need to position labels based on percentage
            const percentage = (value / maxTotal) * 100;
            // Add offset to shift labels to the right
            const offsetPercentage = percentage + 2;
            return (
              <div 
                key={value} 
                className="axis-label" 
                style={{ left: `${offsetPercentage}%` }}
              >
                {value}
              </div>
            );
          })}
        </div>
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
