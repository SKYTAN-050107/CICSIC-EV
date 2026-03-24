import { useMemo, useState } from 'react'

function FactorBar({ label, value, color = 'var(--accent)', onHover, hint }) {
  const width = Math.max(0, Math.min(100, Number(value || 0)))
  return (
    <div
      className="score-row score-row-hover"
      onMouseEnter={() => onHover?.({ label, value, hint })}
      onFocus={() => onHover?.({ label, value, hint })}
      tabIndex={0}
    >
      <div className="score-label">{label}</div>
      <div className="score-track">
        <div className="score-fill" style={{ width: `${width}%`, background: color }} />
      </div>
      <div className="score-value">{Number(value || 0).toFixed(2)}</div>
    </div>
  )
}

function ContributionTable({ title, rows, total }) {
  return (
    <section className="card">
      <h4 style={{ marginTop: 0 }}>{title}</h4>
      <div className="score-grid">
        <div className="score-row score-header">
          <div>Factor</div>
          <div>Weight × Score</div>
          <div>Contribution</div>
        </div>
        {rows.map((row) => (
          <div className="score-row" key={row.label}>
            <div className="score-label">{row.label}</div>
            <div className="mono">{row.weight} × {row.score.toFixed(2)}</div>
            <div className="score-value">{row.value.toFixed(2)}</div>
          </div>
        ))}
      </div>
      <div className="score-total">Total: {total.toFixed(2)}</div>
    </section>
  )
}

export default function ScoreComputationGraph({ scorecard }) {
  const [viewMode, setViewMode] = useState('raw')
  const [hoverInfo, setHoverInfo] = useState(null)

  if (!scorecard) return null

  const f = scorecard.factors || {}

  const socRows = useMemo(() => [
    { label: 'Capacity', weight: 0.4, score: Number(f.capacity_retention || 0) },
    { label: 'Efficiency', weight: 0.3, score: Number(f.efficiency || 0) },
    { label: 'Voltage', weight: 0.3, score: Number(f.voltage_health || 0) },
  ].map((row) => ({ ...row, value: row.weight * row.score })), [f.capacity_retention, f.efficiency, f.voltage_health])

  const sohRows = useMemo(() => [
    { label: 'Capacity', weight: 0.5, score: Number(f.capacity_retention || 0) },
    { label: 'Temperature', weight: 0.2, score: Number(f.temp_stability || 0) },
    { label: 'Cycles', weight: 0.15, score: Number(f.cycle_health || 0) },
    { label: 'IR', weight: 0.15, score: Number(f.ir_health || 0) },
  ].map((row) => ({ ...row, value: row.weight * row.score })), [f.capacity_retention, f.temp_stability, f.cycle_health, f.ir_health])

  const rawFactorRows = [
    { label: 'Capacity Retention', value: Number(f.capacity_retention || 0), color: '#67d39d', hint: 'Q_calc / Q0 × 100' },
    { label: 'Voltage Health', value: Number(f.voltage_health || 0), color: '#6bb9ff', hint: '100 - |(U_min - U_nominal)/U_nominal| × 100' },
    { label: 'Temperature Stability', value: Number(f.temp_stability || 0), color: '#f5c06a', hint: '100 × exp(-σ_T / T_max_limit)' },
    { label: 'Efficiency', value: Number(f.efficiency || 0), color: '#9f8cff', hint: 'E_out / E_in × 100' },
    { label: 'Cycle Health', value: Number(f.cycle_health || 0), color: '#4ad6d2', hint: '(1 - cycle_index / cycle_life_ref) × 100' },
    { label: 'IR Health', value: Number(f.ir_health || 0), color: '#ff8aa3', hint: 'IR0 / IR_current × 100' },
  ]

  const weightedRows = [
    ...socRows.map((r) => ({
      label: `SoC · ${r.label}`,
      value: r.value,
      color: '#5fa8ff',
      hint: `${r.weight} × ${r.score.toFixed(2)} = ${r.value.toFixed(2)}`,
    })),
    ...sohRows.map((r) => ({
      label: `SoH · ${r.label}`,
      value: r.value,
      color: '#7be0ff',
      hint: `${r.weight} × ${r.score.toFixed(2)} = ${r.value.toFixed(2)}`,
    })),
  ]

  const socTotal = socRows.reduce((acc, row) => acc + row.value, 0)
  const sohTotal = sohRows.reduce((acc, row) => acc + row.value, 0)

  return (
    <section className="card section">
      <h3 style={{ marginTop: 0 }}>Score Calculation Visualisation (Mock)</h3>
      <p className="page-subtitle" style={{ marginBottom: 10 }}>
        Toggle between raw factor scores and weighted contributions. Hover any bar to inspect formula details.
      </p>

      <div className="stack">
        <section className="card">
          <div className="toolbar" style={{ marginTop: 0 }}>
            <h4 style={{ margin: 0 }}>Interactive Score Graph</h4>
            <div className="toggle-group" role="tablist" aria-label="Score view mode">
              <button
                className={`toggle-btn ${viewMode === 'raw' ? 'active' : ''}`}
                onClick={() => setViewMode('raw')}
                type="button"
              >
                Raw Scores
              </button>
              <button
                className={`toggle-btn ${viewMode === 'weighted' ? 'active' : ''}`}
                onClick={() => setViewMode('weighted')}
                type="button"
              >
                Weighted Contributions
              </button>
            </div>
          </div>

          {(viewMode === 'raw' ? rawFactorRows : weightedRows).map((row) => (
            <FactorBar
              key={row.label}
              label={row.label}
              value={row.value}
              color={row.color}
              hint={row.hint}
              onHover={setHoverInfo}
            />
          ))}

          {hoverInfo && (
            <div className="score-tip" role="status" aria-live="polite">
              <strong>{hoverInfo.label}</strong>: {Number(hoverInfo.value || 0).toFixed(2)}
              <span className="page-subtitle" style={{ margin: 0 }}> · {hoverInfo.hint}</span>
            </div>
          )}
        </section>

        <div className="kpi-row">
          <ContributionTable title="SoC Composition" rows={socRows} total={socTotal} />
          <ContributionTable title="SoH Composition" rows={sohRows} total={sohTotal} />
        </div>
      </div>
    </section>
  )
}
