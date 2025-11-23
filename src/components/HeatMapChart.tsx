import { risksData } from '../data/risks';
import './HeatMapChart.css';

export function HeatMapChart() {
  // Create a 5x5 matrix for probability vs impact
  const matrix: (number | null)[][] = Array(5).fill(null).map(() => Array(5).fill(null));
  
  // Count risks at each probability-impact intersection
  risksData.forEach(risk => {
    const row = 5 - risk.impact; // Impact on Y-axis (inverted)
    const col = risk.probability - 1; // Probability on X-axis
    if (row >= 0 && row < 5 && col >= 0 && col < 5) {
      matrix[row][col] = (matrix[row][col] || 0) + 1;
    }
  });

  const getRiskColor = (probability: number, impact: number): string => {
    const score = probability * impact;
    if (score >= 15) return '#FF0000'; // Red - High
    if (score >= 9) return '#FFA500'; // Orange - Medium-High
    if (score >= 6) return '#FFFF00'; // Yellow - Medium
    if (score >= 3) return '#90EE90'; // Light Green - Low-Medium
    return '#00AA00'; // Green - Low
  };

  return (
    <div className="heatmap-container">
      <h2>Risk Heat Map</h2>
      <div className="heatmap-wrapper">
        <div className="y-axis-label">Likelihood</div>
        <div className="heatmap-grid">
          <div className="y-axis">
            {[5, 4, 3, 2, 1].map(num => (
              <div key={num} className="y-axis-tick">{num}</div>
            ))}
          </div>
          <div className="grid-content">
            <div className="grid">
              {matrix.map((row, rowIdx) => (
                <div key={rowIdx} className="grid-row">
                  {row.map((count, colIdx) => {
                    const impact = 5 - rowIdx;
                    const probability = colIdx + 1;
                    const color = getRiskColor(probability, impact);
                    return (
                      <div
                        key={`${rowIdx}-${colIdx}`}
                        className="grid-cell"
                        style={{ backgroundColor: color }}
                        title={count ? `${count} risk(s)` : 'No risks'}
                      >
                        {count && <span className="cell-count">{count}</span>}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="x-axis">
              {[1, 2, 3, 4, 5].map(num => (
                <div key={num} className="x-axis-tick">{num}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="x-axis-label">Impact</div>
      </div>
      <div className="legend">
        <p>For this example: 1 = low, 5 = high</p>
        <p>The color of the cells shown above is only an example. The actual determination each cell have which colors is up to the user of the chart.</p>
      </div>
    </div>
  );
}
