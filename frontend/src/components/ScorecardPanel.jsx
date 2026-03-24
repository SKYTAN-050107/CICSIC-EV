export default function ScorecardPanel({ scorecard }) {
  if (!scorecard) return null

  const factors = scorecard.factors || {}

  return (
    <section className="card">
      <h3 style={{ marginTop: 0 }}>Battery Health Scorecard</h3>
      <div className="kpi-row" style={{ marginBottom: 12 }}>
        <div className="card" style={{ padding: 12 }}>
          <div className="card-title">Initial SoC Score</div>
          <div className="card-value">{scorecard.soc_score}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <div className="card-title">SoH Score</div>
          <div className="card-value">{scorecard.soh_score}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <div className="card-title">Policy Tier</div>
          <div className="card-value" style={{ fontSize: '1.2rem' }}>{scorecard.recommended_policy_tier}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <div className="card-title">Maintenance Flag</div>
          <div className="card-value" style={{ fontSize: '1.2rem' }}>{scorecard.maintenance_flag ? 'YES' : 'NO'}</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Factor</th><th>Score (0-100)</th><th>Interpretation</th></tr>
          </thead>
          <tbody>
            <tr><td>Capacity Retention</td><td>{factors.capacity_retention}</td><td>{factors.capacity_retention >= 80 ? 'Healthy' : 'Alert'}</td></tr>
            <tr><td>Voltage Health</td><td>{factors.voltage_health}</td><td>{factors.voltage_health >= 95 ? 'Stable' : 'Sag risk'}</td></tr>
            <tr><td>Temperature Stability</td><td>{factors.temp_stability}</td><td>{factors.temp_stability >= 90 ? 'Stable' : 'Thermal stress'}</td></tr>
            <tr><td>Efficiency</td><td>{factors.efficiency}</td><td>{factors.efficiency >= 95 ? 'Efficient' : 'Lossy cycle'}</td></tr>
            <tr><td>Cycle Health</td><td>{factors.cycle_health}</td><td>{factors.cycle_health >= 75 ? 'Mid/early life' : 'Aged'}</td></tr>
            <tr><td>IR Health</td><td>{factors.ir_health}</td><td>{factors.ir_health >= 85 ? 'Low resistance rise' : 'Resistance growth'}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
