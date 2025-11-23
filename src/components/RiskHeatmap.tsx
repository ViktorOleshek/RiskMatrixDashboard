import { useState } from 'react';
import { risksData } from '../data/risks';
import './RiskHeatmap.css';

export function RiskHeatmap() {
  const [selectedRisk, setSelectedRisk] = useState<number | null>(null);
  const [xAxis, setXAxis] = useState<'probability' | 'impact'>('probability');
  const [yAxis, setYAxis] = useState<'impact' | 'probability'>('impact');

  const getRiskColor = (score: number): string => {
    if (score >= 15) return '#E74C3C'; // Red
    if (score >= 10) return '#F39C12'; // Orange
    if (score >= 6) return '#F1C40F'; // Yellow
    return '#2ECC71'; // Green
  };

  const getAxisValue = (risk: any, axis: 'probability' | 'impact'): number => {
    return axis === 'probability' ? risk.probability : risk.impact;
  };

  // Normalize values to percentage (0-100)
  const normalizeValue = (value: number, max: number = 5): number => {
    return (value / max) * 100;
  };

  const risksSorted = [...risksData].sort((a, b) => b.totalRiskScore - a.totalRiskScore);

  return (
    <div className="risk-heatmap-container">
      <div className="heatmap-header">
        <h2>Risk Heatmap</h2>
        <div className="heatmap-controls">
          <button className="control-btn">
            <span>🔒</span>
          </button>
          <button className="control-btn">Save As</button>
          <button className="download-btn">Download pdf</button>
        </div>
      </div>

      <div className="heatmap-options">
        <div className="option-group">
          <span>➜ X-axis - Likelihood</span>
          <select value={xAxis} onChange={(e) => setXAxis(e.target.value as any)}>
            <option value="probability">Likelihood</option>
            <option value="impact">Impact</option>
          </select>
        </div>
        <div className="option-group">
          <span>↑ Y-axis - Impact</span>
          <select value={yAxis} onChange={(e) => setYAxis(e.target.value as any)}>
            <option value="impact">Impact</option>
            <option value="probability">Likelihood</option>
          </select>
        </div>
        <div className="option-group">
          <span>⚫⚫ Color - Inherent Risk Heat</span>
          <select disabled>
            <option>Inherent Risk Heat</option>
          </select>
        </div>
        <div className="option-group">
          <span>⊗3 Size - Inherent Risk Score</span>
          <select disabled>
            <option>Inherent Risk Score</option>
          </select>
        </div>
        <div className="zoom-controls">
          <span>Zoom: <button>In</button> <button>Out</button></span>
        </div>
      </div>

      <div className="heatmap-content">
        <div className="heatmap-chart">
          <div className="y-axis-label">Impact</div>
          <div className="chart-area">
            <svg viewBox="0 0 700 500" className="chart-svg">
              {/* Grid lines */}
              {[1, 2, 3, 4, 5].map(i => (
                <line
                  key={`v-${i}`}
                  x1={normalizeValue(i) * 7}
                  y1="0"
                  x2={normalizeValue(i) * 7}
                  y2="500"
                  stroke="#e0e0e0"
                  strokeDasharray="2,2"
                />
              ))}
              {[1, 2, 3, 4, 5].map(i => (
                <line
                  key={`h-${i}`}
                  x1="0"
                  y1={500 - normalizeValue(i) * 5}
                  x2="700"
                  y2={500 - normalizeValue(i) * 5}
                  stroke="#e0e0e0"
                  strokeDasharray="2,2"
                />
              ))}

              {/* Border */}
              <rect x="0" y="0" width="700" height="500" fill="none" stroke="#333" strokeWidth="2" />

              {/* Risk bubbles */}
              {risksSorted.map((risk, idx) => {
                const xVal = getAxisValue(risk, xAxis);
                const yVal = getAxisValue(risk, yAxis);
                const x = normalizeValue(xVal) * 7;
                const y = 500 - normalizeValue(yVal) * 5;
                const radius = 15 + (risk.totalRiskScore / 20) * 15;
                const color = getRiskColor(risk.totalRiskScore);
                const isSelected = selectedRisk === idx;

                return (
                  <g key={idx}>
                    <circle
                      cx={x}
                      cy={y}
                      r={radius}
                      fill={color}
                      opacity={isSelected ? 1 : 0.8}
                      stroke={isSelected ? '#000' : 'none'}
                      strokeWidth={isSelected ? 2 : 0}
                      style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                      onClick={() => setSelectedRisk(isSelected ? null : idx)}
                    />
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="white"
                      fontSize="14"
                      fontWeight="bold"
                      pointerEvents="none"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Axes labels */}
            <div className="x-axis-labels">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                  {i === 0 ? '0%' : `${i * 20}%`}
                </div>
              ))}
            </div>
          </div>
          <div className="x-axis-label">Likelihood</div>
        </div>

        {/* Risk legend */}
        <div className="risk-legend">
          <h3>Risk Heat Ranking</h3>
          <div className="legend-list">
            {risksSorted.map((risk, idx) => (
              <div
                key={idx}
                className={`legend-item ${selectedRisk === idx ? 'selected' : ''}`}
                onClick={() => setSelectedRisk(selectedRisk === idx ? null : idx)}
                style={{ backgroundColor: selectedRisk === idx ? '#f0f0f0' : 'transparent' }}
              >
                <span className="legend-number">{idx + 1}.</span>
                <span className="legend-text">{risk.risk.substring(0, 40)}...</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected risk details */}
      {selectedRisk !== null && (
        <div className="risk-details">
          <div className="details-header">
            <h3>Risk #{selectedRisk + 1}: {risksSorted[selectedRisk].risk}</h3>
            <button onClick={() => setSelectedRisk(null)}>×</button>
          </div>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Likelihood:</span>
              <span className="detail-value">{risksSorted[selectedRisk].probability} (44.4%)</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Impact:</span>
              <span className="detail-value">{risksSorted[selectedRisk].impact} (14.1%)</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Inherent Risk Heat:</span>
              <span className="detail-value">13.9%</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Inherent Risk Score:</span>
              <span className="detail-value">{risksSorted[selectedRisk].totalRiskScore}</span>
            </div>
          </div>
          <button className="assess-btn">Assess This Risk</button>
        </div>
      )}
    </div>
  );
}
