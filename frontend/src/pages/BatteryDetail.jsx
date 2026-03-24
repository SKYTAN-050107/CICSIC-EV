import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { gateway } from '../api/gateway'
import { useAuth } from '../context/AuthContext'
import RULChart from '../components/RULChart'
import SOHChart from '../components/SOHChart'
import HazardChart from '../components/HazardChart'
import ScorecardPanel from '../components/ScorecardPanel'

export default function BatteryDetail() {
  const { id } = useParams()
  const { role } = useAuth()
  const [history, setHistory] = useState(null)
  const [risk, setRisk] = useState(null)
  const [scorecard, setScorecard] = useState(null)
  const [source, setSource] = useState('api')

  useEffect(() => {
    const calls = role === 'Insurance Enterprise'
      ? [gateway.getBattery(id), gateway.getBatteryRisk(id), gateway.getBatteryScorecard(id)]
      : [gateway.getBattery(id), gateway.getBatteryRisk(id)]

    Promise.all(calls).then((res) => {
      const [h, r, s] = res
      setHistory(h)
      setRisk(r)
      if (s) setScorecard(s)
      setSource(res.some((x) => x.__source === 'mock') ? 'mock' : 'api')
    })
  }, [id, role])

  return (
    <main className="page">
      <h2 className="page-title">Battery Detail: {id}</h2>
      <div className="toolbar">
        <span className={`badge ${source}`}>Data Source: {source.toUpperCase()}</span>
      </div>
      {history && (
        <div className="stack">
          <SOHChart soh={history.SOH} />
          <RULChart rul={history.RUL} />

          <div className="section card">
            <h3>Diagnostic Inference & Recommendations</h3>
            <p style={{ opacity: 0.8, lineHeight: '1.6', marginBottom: '24px' }}>
              <strong>Analysis:</strong> The battery pack demonstrates a stable linear degradation pattern consistent with ~300 cycle usage. 
              The internal resistance (IR) remains within nominal bounds (0.016-0.018 Ω), suggesting healthy electrode chemistry. 
              However, slight thermal variance during rapid charging events indicates potential cooling efficiency loss in Module 3.
            </p>
            
            <h4 style={{ fontSize: '0.9rem', color: '#00e5a0', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Operational Suggestions</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', borderLeft: '3px solid #00e5a0' }}>
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>Optimize Charging Schedule</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>Limit DC fast charging to sessions below 80% SoC to mitigate thermal stress. Prefer overnight AC charging for cell balancing.</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', borderLeft: '3px solid #fbbf24' }}>
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>Thermal Management</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>Inspect coolant flow rates for Module 3. Ensure preventive maintenance checks on thermal interface materials during next service.</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', borderLeft: '3px solid #00b8ff' }}>
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>Utilization Strategy</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>Current usage profile is ideal for urban delivery routes. Cycle depth of 20-70% is recommended for life extension.</div>
              </div>
            </div>
          </div>

          <div className="section">
            <h3>Last 20 Cycles</h3>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Cycle</th><th>SOH Actual</th><th>SOH Predicted</th></tr></thead>
                <tbody>
                  {history.points.slice(-20).map((p) => (
                    <tr key={p.cycle_index}><td>{p.cycle_index}</td><td>{p.SOH_actual}</td><td>{p.SOH_predicted}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {role === 'Insurance Enterprise' && scorecard && <div className="section"><ScorecardPanel scorecard={scorecard} /></div>}
      {risk && <div className="section"><HazardChart breakdown={risk.breakdown} /></div>}
    </main>
  )
}
