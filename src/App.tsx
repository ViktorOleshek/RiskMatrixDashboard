import { useState } from 'react'
import { HeatMapChart } from './components/HeatMapChart'
import { RiskBreakdown } from './components/RiskBreakdown'
import { RiskHeatmap } from './components/RiskHeatmap'
import './App.css'

type TabType = 'heatmap' | 'breakdown' | 'interactive'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('heatmap')

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Risk Visualization Dashboard</h1>
        <p>CCS Music Platform - Risk Analysis</p>
      </header>

      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'heatmap' ? 'active' : ''}`}
            onClick={() => setActiveTab('heatmap')}
          >
            Risk Heat Map
          </button>
          <button
            className={`tab ${activeTab === 'breakdown' ? 'active' : ''}`}
            onClick={() => setActiveTab('breakdown')}
          >
            Risk Breakdown
          </button>
          <button
            className={`tab ${activeTab === 'interactive' ? 'active' : ''}`}
            onClick={() => setActiveTab('interactive')}
          >
            Interactive Heatmap
          </button>
        </div>
      </div>

      <main className="content">
        {activeTab === 'heatmap' && <HeatMapChart />}
        {activeTab === 'breakdown' && <RiskBreakdown />}
        {activeTab === 'interactive' && <RiskHeatmap />}
      </main>
    </div>
  )
}

export default App
