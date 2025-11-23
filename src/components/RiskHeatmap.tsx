import { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { risksData } from '../data/risks';
import './RiskHeatmap.css';

export function RiskHeatmap() {
  const [selectedRisk, setSelectedRisk] = useState<number | null>(null);
  const [xAxis, setXAxis] = useState<'probability' | 'impact'>('probability');
  const [yAxis, setYAxis] = useState<'impact' | 'probability'>('impact');
  const [isLocked, setIsLocked] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoverPosition, setHoverPosition] = useState<{ x: number, y: number } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalRiskData, setModalRiskData] = useState<any>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const getRiskColor = (score: number, asRGB: boolean = false): string | [number, number, number] => {
    if (score >= 15) return asRGB ? [231, 76, 60] : '#E74C3C'; // Red
    if (score >= 10) return asRGB ? [243, 156, 18] : '#F39C12'; // Orange
    if (score >= 6) return asRGB ? [241, 196, 15] : '#F1C40F'; // Yellow
    return asRGB ? [46, 204, 113] : '#2ECC71'; // Green
  };

  const getAxisValue = (risk: any, axis: 'probability' | 'impact'): number => {
    return axis === 'probability' ? risk.probability : risk.impact;
  };

  // Normalize values to percentage (0-100)
  const normalizeValue = (value: number, max: number = 5): number => {
    return (value / max) * 100;
  };

  const risksSorted = [...risksData].sort((a, b) => b.totalRiskScore - a.totalRiskScore);
  
  // Zoom functionality now only through buttons

  // Handler functions
  const handleLockToggle = () => {
    setIsLocked(!isLocked);
  };

  const handleSaveAs = () => {
    const format = prompt(
      'Select format to save:\n1. JSON\n2. CSV\n3. Excel (XLSX)',
      '1'
    );

    if (!format) return;

    let content: string;
    let filename: string;
    let mimeType: string;

    const dateStr = new Date().toISOString().split('T')[0];

    if (format === '1' || format.toLowerCase() === 'json') {
      // JSON format
      content = JSON.stringify(risksSorted, null, 2);
      filename = `risk-heatmap-${dateStr}.json`;
      mimeType = 'application/json';
    } else if (format === '2' || format.toLowerCase() === 'csv') {
      // CSV format
      const headers = ['Risk', 'Category', 'Probability', 'Impact', 'Total Risk Score', 'Owner', 'Status'];
      const rows = risksSorted.map(risk => [
        `"${risk.risk.replace(/"/g, '""')}"`,
        risk.category,
        risk.probability,
        risk.impact,
        risk.totalRiskScore,
        risk.owner,
        risk.status
      ]);
      content = [headers, ...rows].map(row => row.join(',')).join('\n');
      filename = `risk-heatmap-${dateStr}.csv`;
      mimeType = 'text/csv';
    } else if (format === '3' || format.toLowerCase() === 'xlsx') {
      // Simple Excel format (tab-separated values that Excel can open)
      const headers = ['Risk', 'Category', 'Probability', 'Impact', 'Total Risk Score', 'Owner', 'Status'];
      const rows = risksSorted.map(risk => [
        risk.risk,
        risk.category,
        risk.probability,
        risk.impact,
        risk.totalRiskScore,
        risk.owner,
        risk.status
      ]);
      content = [headers, ...rows].map(row => row.join('\t')).join('\n');
      filename = `risk-heatmap-${dateStr}.xlsx`;
      mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    } else {
      alert('Invalid format selected');
      return;
    }

    const dataBlob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 12;
      let yPosition = margin;

      // Header background - gradient effect with multi-color blocks
      pdf.setFillColor(60, 90, 190); // Dark blue
      pdf.rect(0, 0, pageWidth, 30, 'F');
      
      // Decorative elements
      pdf.setFillColor(90, 120, 220); // Medium blue
      pdf.rect(pageWidth - 50, 0, 50, 30, 'F');
      
      pdf.setFillColor(120, 150, 240); // Light blue
      pdf.rect(pageWidth - 15, 0, 15, 30, 'F');

      // Title
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.setFont('Helvetica', 'bold');
      pdf.text('Risk Heatmap Report', margin, 12);

      // Subtitle
      pdf.setFontSize(9);
      pdf.setFont('Helvetica', 'normal');
      pdf.text('CCS Music Platform - Risk Analysis', margin, 19);

      // Reset text color
      pdf.setTextColor(0, 0, 0);
      yPosition = 38;

      // Date and summary
      pdf.setFontSize(9);
      pdf.setFont('Helvetica', 'normal');
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition);
      yPosition += 6;
      pdf.text(`Total Risks: ${risksSorted.length}`, margin, yPosition);
      yPosition += 10;

      // Risk data
      pdf.setFontSize(10);
      pdf.setFont('Helvetica', 'bold');
      pdf.text('Risk Details:', margin, yPosition);
      yPosition += 7;

      pdf.setFontSize(8);
      pdf.setFont('Helvetica', 'normal');

      risksSorted.forEach((risk, idx) => {
        // Check if we need a new page
        const estimatedHeight = 20; // Approximate height needed for each risk
        if (yPosition + estimatedHeight > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
        }

        // Risk number and title background
        const riskColor = getRiskColor(risk.totalRiskScore, true) as [number, number, number];
        
        pdf.setFillColor(riskColor[0], riskColor[1], riskColor[2]);
        pdf.rect(margin - 1, yPosition - 2.5, pageWidth - 2 * margin + 2, 5, 'F');

        pdf.setTextColor(255, 255, 255);
        pdf.setFont('Helvetica', 'bold');
        pdf.setFontSize(8);
        pdf.text(`${idx + 1}. ${risk.risk.substring(0, 70)}`, margin, yPosition + 0.5);
        yPosition += 5;

        // Risk details
        pdf.setTextColor(0, 0, 0);
        pdf.setFont('Helvetica', 'normal');
        pdf.setFontSize(7);

        pdf.text(`Category: ${risk.category}`, margin + 1, yPosition);
        yPosition += 3;
        
        pdf.text(`Probability: ${risk.probability}  |  Impact: ${risk.impact}  |  Score: ${risk.totalRiskScore}`, margin + 1, yPosition);
        yPosition += 3;

        pdf.text(`Owner: ${risk.owner}  |  Status: ${risk.status}`, margin + 1, yPosition);
        yPosition += 4;

        // Mitigation strategy - full text with word wrap
        pdf.setFont('Helvetica', 'normal');
        pdf.setFontSize(7);
        pdf.setTextColor(40, 40, 40);
        
        const maxWidth = pageWidth - 2 * margin - 2;
        const mitigation = `Mitigation: ${risk.mitigationStrategy}`;
        const wrappedText = pdf.splitTextToSize(mitigation, maxWidth);
        
        wrappedText.forEach((line: string) => {
          if (yPosition > pageHeight - margin - 5) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(line, margin + 1, yPosition);
          yPosition += 3;
        });

        yPosition += 2;
      });

      // Footer with design elements
      // Footer line
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);
      
      // Footer text
      pdf.setFontSize(7);
      pdf.setTextColor(120, 120, 120);
      pdf.text('Risk Visualization Dashboard', margin, pageHeight - 5);
      
      // Date
      const dateStr = new Date().toLocaleDateString();
      pdf.text(dateStr, pageWidth / 2, pageHeight - 5, { align: 'center' });
      
      // Page number with circle
      const pageNumText = `Page ${pdf.internal.pages.length - 1}`;
      pdf.text(pageNumText, pageWidth - margin - 5, pageHeight - 5, { align: 'right' });
      
      // Logo/Watermark
      pdf.setFillColor(240, 240, 240);
      pdf.circle(margin + 4, pageHeight - 5, 3, 'F');
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(5);
      pdf.text('CCS', margin + 4, pageHeight - 4, { align: 'center' });

      pdf.save(`risk-heatmap-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      alert('Error generating PDF. Please try again.');
      console.error(error);
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev * 1.2, 3.0));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev / 1.2, 0.5));
  };
  
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isLocked) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    // Update hover position for tooltips and guides
    const svgElement = svgRef.current;
    if (svgElement) {
      const rect = svgElement.getBoundingClientRect();
      const x = (e.clientX - rect.left) / zoomLevel + panOffset.x;
      const y = (e.clientY - rect.top) / zoomLevel + panOffset.y;
      setHoverPosition({ x, y });
    }
    
    // Handle dragging functionality
    if (!isDragging || isLocked) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setPanOffset(prev => ({
      x: prev.x + dx / zoomLevel,
      y: prev.y + dy / zoomLevel
    }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    if (isDragging) setIsDragging(false);
  };

  const handleAssessRisk = () => {
    if (selectedRisk === null) return;
    const risk = risksSorted[selectedRisk];
    setModalRiskData(risk);
    setShowModal(true);
  };
  
  const handleCloseModal = () => {
    setShowModal(false);
  };

  return (
    <div className="risk-heatmap-container">
      <div className="heatmap-header">
        <h2>Risk Heatmap</h2>
        <div className="heatmap-controls">
          <button className="control-btn" onClick={handleLockToggle} title={isLocked ? 'Unlock' : 'Lock'}>
            <span>{isLocked ? '🔒' : '🔓'}</span>
          </button>
          <button className="control-btn" onClick={handleSaveAs}>Save As</button>
          <button className="download-btn" onClick={handleDownloadPdf}>Download pdf</button>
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
          <span>Zoom: <button onClick={handleZoomIn}>In</button> <button onClick={handleZoomOut}>Out</button></span>
        </div>
      </div>

      <div className="heatmap-content">
        <div className="heatmap-chart">
          <div className="y-axis-label-left">Likelihood</div>
          <div className="chart-area-wrapper">
            <div className="y-axis-label">Impact</div>
            <div className="chart-area">
              <svg 
                ref={svgRef}
                viewBox={`${-panOffset.x} ${-panOffset.y} ${800} ${600}`}
                className="chart-svg" 
                style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', cursor: isDragging ? 'grabbing' : 'grab' }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
              >
              {/* Grid lines */}
              {[1, 2, 3, 4, 5].map(i => (
                <line
                  key={`v-${i}`}
                  x1={normalizeValue(i) * 8}
                  y1="0"
                  x2={normalizeValue(i) * 8}
                  y2="600"
                  stroke="#e0e0e0"
                  strokeDasharray="2,2"
                />
              ))}
              {[1, 2, 3, 4, 5].map(i => (
                <line
                  key={`h-${i}`}
                  x1="0"
                  y1={600 - normalizeValue(i) * 6}
                  x2="800"
                  y2={600 - normalizeValue(i) * 6}
                  stroke="#e0e0e0"
                  strokeDasharray="2,2"
                />
              ))}

              {/* Border */}
              <rect x="0" y="0" width="800" height="600" fill="none" stroke="#333" strokeWidth="2" />
              
              {/* Hover guides */}
              {hoverPosition && !isDragging && !isLocked && (
                <>
                  <line 
                    x1="0" 
                    y1={hoverPosition.y} 
                    x2="800" 
                    y2={hoverPosition.y} 
                    stroke="#4A90E2" 
                    strokeWidth="1" 
                    strokeDasharray="5,5" 
                  />
                  <line 
                    x1={hoverPosition.x} 
                    y1="0" 
                    x2={hoverPosition.x} 
                    y2="600" 
                    stroke="#4A90E2" 
                    strokeWidth="1" 
                    strokeDasharray="5,5" 
                  />
                </>
              )}

              {/* Risk background grid */}
              {[0, 20, 40, 60, 80, 100].map(i => (
                <line
                  key={`bg-v-${i}`}
                  x1={i * 8}
                  y1="0"
                  x2={i * 8}
                  y2="600"
                  stroke="#f0f0f0"
                  strokeWidth="1"
                />
              ))}
              {[0, 20, 40, 60, 80, 100].map(i => (
                <line
                  key={`bg-h-${i}`}
                  x1="0"
                  y1={i * 6}
                  x2="800"
                  y2={i * 6}
                  stroke="#f0f0f0"
                  strokeWidth="1"
                />
              ))}
              
              {/* Risk bubbles */}
              {risksSorted.map((risk, idx) => {
                const xVal = getAxisValue(risk, xAxis);
                const yVal = getAxisValue(risk, yAxis);
                let x = normalizeValue(xVal) * 8;
                let y = 600 - normalizeValue(yVal) * 6;
                
                // Add jitter to overlapping bubbles
                const jitterAmount = 25;
                const angle = (idx * 137.5) * (Math.PI / 180); // Golden angle for even distribution
                x += Math.cos(angle) * jitterAmount;
                y += Math.sin(angle) * jitterAmount;
                
                const radius = 20 + (risk.totalRiskScore / 20) * 15;
                
                // Get color based on risk score
                const color = getRiskColor(risk.totalRiskScore) as string;
                
                const isSelected = selectedRisk === idx;
                
                // Add gradient for bubble effect
                const gradientId = `grad-${idx}`;
                
                return (
                  <g key={idx}>
                    <defs>
                      <radialGradient
                        id={gradientId}
                        cx="40%"
                        cy="40%"
                        r="60%"
                        fx="40%"
                        fy="40%"
                      >
                        <stop
                          offset="0%"
                          style={{ stopColor: 'white', stopOpacity: 0.3 }}
                        />
                        <stop
                          offset="100%"
                          style={{ stopColor: color, stopOpacity: 0.95 }}
                        />
                      </radialGradient>
                    </defs>
                    
                    {/* Shadow */}
                    {isSelected && (
                      <circle
                        cx={x}
                        cy={y}
                        r={radius + 4}
                        fill="rgba(0,0,0,0.2)"
                      />
                    )}
                    
                    {/* Main bubble */}
                    <circle
                      cx={x}
                      cy={y}
                      r={radius}
                      fill={`url(#${gradientId})`}
                      opacity={isSelected ? 1 : 0.85}
                      stroke={isSelected ? '#333' : 'none'}
                      strokeWidth={isSelected ? 2 : 0}
                      style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                      onClick={() => setSelectedRisk(isSelected ? null : idx)}
                    />
                    
                    {/* Number label */}
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="white"
                      fontSize="16"
                      fontWeight="bold"
                      pointerEvents="none"
                      style={{ textShadow: '0px 1px 2px rgba(0,0,0,0.5)' }}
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
          <button className="assess-btn" onClick={handleAssessRisk}>Assess This Risk</button>
        </div>
      )}
      
      {/* Modal for Risk Assessment */}
      {showModal && modalRiskData && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Risk Assessment</h2>
              <button className="modal-close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <div className="modal-body">
              <div className="modal-risk-title">
                <div className="modal-risk-tag" style={{ backgroundColor: getRiskColor(modalRiskData.totalRiskScore) as string }}>
                  {modalRiskData.totalRiskScore}
                </div>
                <h3>{modalRiskData.risk}</h3>
              </div>
              
              <div className="modal-info-section">
                <h4>Risk Information</h4>
                <div className="modal-info-grid">
                  <div className="modal-info-item">
                    <span className="modal-info-label">Category</span>
                    <span className="modal-info-value">{modalRiskData.category}</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">Probability</span>
                    <span className="modal-info-value">{modalRiskData.probability} / 5</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">Impact</span>
                    <span className="modal-info-value">{modalRiskData.impact} / 5</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">Risk Score</span>
                    <span className="modal-info-value">{modalRiskData.totalRiskScore}</span>
                  </div>
                </div>
              </div>
              
              <div className="modal-info-section">
                <h4>Ownership & Management</h4>
                <div className="modal-info-grid">
                  <div className="modal-info-item">
                    <span className="modal-info-label">Owner</span>
                    <span className="modal-info-value">{modalRiskData.owner}</span>
                  </div>
                  <div className="modal-info-item">
                    <span className="modal-info-label">Status</span>
                    <span className="modal-info-value modal-status">{modalRiskData.status}</span>
                  </div>
                </div>
              </div>
              
              <div className="modal-info-section">
                <h4>Mitigation Strategy</h4>
                <p className="modal-mitigation">{modalRiskData.mitigationStrategy}</p>
              </div>
              
              <div className="modal-info-section">
                <h4>Comments</h4>
                <p className="modal-comments">{modalRiskData.comments}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-action-btn" onClick={handleCloseModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
