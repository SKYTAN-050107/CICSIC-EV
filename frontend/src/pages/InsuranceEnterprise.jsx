import { useEffect, useState } from 'react'
import { gateway } from '../api/gateway'
import { useEvConnection } from '../context/EvConnectionContext'
import ScoreComputationGraph from '../components/ScoreComputationGraph'

export default function InsuranceEnterprise() {
  const { vehicleId } = useEvConnection()
  const [scorecard, setScorecard] = useState(null)
  const [quote, setQuote] = useState(null)
  const [packages, setPackages] = useState([])
  const [source, setSource] = useState('api')

  useEffect(() => {
    if (!vehicleId) return
    Promise.all([
      gateway.getBatteryScorecard(vehicleId),
      gateway.getInsuranceQuote(vehicleId),
      gateway.getInsurancePackages(vehicleId),
    ]).then(([s, q, p]) => {
      setScorecard(s)
      setQuote(q)
      setPackages(p.packages || [])
      setSource(s.__source === 'mock' || q.__source === 'mock' || p.__source === 'mock' ? 'mock' : 'api')
    })
  }, [vehicleId])

  return (
    <main className="page">
      <h2 className="page-title">Insurance Enterprise Workspace</h2>
      <p className="page-subtitle">Policy calculation based on connected vehicle scorecard.</p>
      <div className="toolbar">
        <span className={`badge ${source}`}>Data Source: {source.toUpperCase()}</span>
      </div>

      {scorecard && (
        <section className="kpi-row">
          <div className="card"><div className="card-title">SoC Score</div><div className="card-value">{scorecard.soc_score}</div></div>
          <div className="card"><div className="card-title">SoH Score</div><div className="card-value">{scorecard.soh_score}</div></div>
          <div className="card"><div className="card-title">Policy Tier</div><div className="card-value" style={{ fontSize: '1.2rem' }}>{scorecard.recommended_policy_tier}</div></div>
          <div className="card"><div className="card-title">Maintenance Flag</div><div className="card-value" style={{ fontSize: '1.2rem' }}>{scorecard.maintenance_flag ? 'YES' : 'NO'}</div></div>
        </section>
      )}

      {quote && (
        <section className="card section">
          <h3 style={{ marginTop: 0 }}>Insurance Policy Decision</h3>
          <div className="table-wrap">
            <table className="table">
              <tbody>
                <tr><th>Vehicle</th><td>{quote.cell_id}</td></tr>
                <tr><th>Policy Tier</th><td>{quote.policy_tier}</td></tr>
                <tr><th>Base Insured Amount</th><td>{quote.base_insured_amount}</td></tr>
                <tr><th>Recommended Insured Amount</th><td>{quote.recommended_insured_amount}</td></tr>
                <tr><th>Premium Rate</th><td>{quote.premium_rate_percent}%</td></tr>
                <tr><th>Estimated Annual Premium</th><td>{quote.estimated_annual_premium}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="page-subtitle" style={{ marginTop: 12 }}>{quote.notes}</p>
        </section>
      )}

      {scorecard && <ScoreComputationGraph scorecard={scorecard} />}

      {packages.length > 0 && (
        <section className="card section">
          <h3 style={{ marginTop: 0 }}>Insurance Packages for Connected Vehicle</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Tier</th>
                  <th>Insured Amount</th>
                  <th>Premium Rate</th>
                  <th>Annual Premium</th>
                  <th>Summary</th>
                  <th>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.package_code}>
                    <td>{pkg.package_name}</td>
                    <td>{pkg.policy_tier}</td>
                    <td>{pkg.insured_amount}</td>
                    <td>{pkg.premium_rate_percent}%</td>
                    <td>{pkg.estimated_annual_premium}</td>
                    <td>{pkg.coverage_summary}</td>
                    <td>{pkg.recommended ? 'Recommended' : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}
