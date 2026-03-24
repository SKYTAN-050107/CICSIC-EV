import { useEffect, useState, useMemo } from 'react'
import { gateway } from '../api/gateway'
import SummaryCard from '../components/SummaryCard'
import AlertBanner from '../components/AlertBanner'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [source, setSource] = useState('api')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCard, setActiveCard] = useState('all')

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    
    try {
      const [s, a] = await Promise.all([gateway.getFleetSummary(), gateway.getFleetAlerts()])
      setSummary(s)
      setAlerts(a.alerts || [])
      setSource(s.__source === 'mock' || a.__source === 'mock' ? 'mock' : 'api')
    } catch (err) {
      console.error("Failed to fetch dashboard data", err)
    } finally {
      setLoading(false)
      if (isRefresh) setTimeout(() => setRefreshing(false), 600)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredAlerts = useMemo(() => {
    if (!summary) return []
    let data = alerts
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      data = data.filter(item => 
        item.cell_id.toLowerCase().includes(term) || 
        item.severity.toLowerCase().includes(term)
      )
    }
    if (activeCard === 'alerts') {
      data = [...data].sort((a, b) => {
        const severityOrder = { critical: 3, high: 2, medium: 1, low: 0 }
        return severityOrder[b.severity] - severityOrder[a.severity]
      })
    } else if (activeCard === 'health') {
      data = [...data].sort((a, b) => parseFloat(a.soh) - parseFloat(b.soh))
    }
    return data
  }, [alerts, searchTerm, activeCard, summary])

  const getHealthColor = (val) => {
    const v = parseFloat(val)
    if (v > 90) return '#00e5a0'
    if (v > 80) return '#00b8ff'
    if (v > 70) return '#ffc56b'
    return '#ff6b35'
  }

  const getSeverityClass = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical': return 'badge-critical'
      case 'high': return 'badge-high'
      case 'medium': return 'badge-medium'
      default: return 'badge-low'
    }
  }

  return (
    <main className="page">
      <div className="login-top-row" style={{marginBottom: '24px'}}>
        <div>
          <h2 className="page-title" style={{marginBottom: '4px'}}>Dashboard</h2>
          <div className="page-subtitle">Real-time Fleet Monitoring</div>
        </div>
        
        <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
          <div className="search-bar">
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search Cell ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <button 
            className={`button ghost ${refreshing ? 'refresh-spin' : ''}`} 
            onClick={() => fetchData(true)}
            disabled={refreshing}
            style={{width: '42px', height: '42px', padding: 0, display: 'grid', placeItems: 'center', borderRadius: '12px'}}
            title="Refresh Data"
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          </button>
        </div>
      </div>

      <div className="toolbar" style={{justifyContent: 'space-between'}}>
        <AlertBanner text={source === 'mock' ? "Mock Mode Active: Data is synthetic." : null} />
        <span className={`badge ${source}`}>Source: {source.toUpperCase()}</span>
      </div>

      {loading && !summary ? (
        <div className="section" style={{textAlign: 'center', padding: '40px', color: 'var(--muted)'}}>Loading Fleet Data...</div>
      ) : summary && (
        <>
          <section className="metric-grid">
            <SummaryCard 
              label="Total Batteries" 
              value={summary.total_batteries} 
              onClick={() => setActiveCard('all')}
              isActive={activeCard === 'all'}
            />
            <SummaryCard 
              label="Avg SOH" 
              value={summary.avg_soh + '%'} 
              onClick={() => setActiveCard('health')}
              isActive={activeCard === 'health'}
            />
            <SummaryCard 
              label="Avg RUL" 
              value={summary.avg_rul} 
              onClick={() => setActiveCard('health')} 
              isActive={false} 
            />
            <SummaryCard 
              label="Active Alerts" 
              value={summary.active_alerts} 
              onClick={() => setActiveCard('alerts')}
              isActive={activeCard === 'alerts'}
            />
          </section>

          <section className="section card" style={{padding: '0'}}>
            <div style={{padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <h3 style={{margin: 0, fontSize: '1.1rem'}}>
                {activeCard === 'alerts' ? 'Critical Alerts' : activeCard === 'health' ? 'Lowest Health Batteries' : 'Fleet Status'}
              </h3>
              <div style={{fontSize: '0.85rem', color: 'var(--muted)'}}>
                Showing {filteredAlerts.length} {filteredAlerts.length === 1 ? 'entry' : 'entries'}
              </div>
            </div>

            <div className="table-wrap" style={{border: 'none', borderRadius: '0 0 18px 18px', boxShadow: 'none'}}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{paddingLeft: '24px'}}>Cell ID</th>
                    <th>State of Health (SOH)</th>
                    <th>Rem. Useful Life (RUL)</th>
                    <th>Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAlerts.length > 0 ? filteredAlerts.map((item) => (
                    <tr key={item.cell_id}>
                      <td style={{paddingLeft: '24px', fontWeight: '600', color: 'var(--text)'}}>{item.cell_id}</td>
                      <td>
                        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                          <div className="health-bar-container">
                            <div 
                              className="health-bar-fill" 
                              style={{
                                width: `${parseFloat(item.soh)}%`, 
                                background: getHealthColor(item.soh)
                              }}
                            ></div>
                          </div>
                          <span style={{width: '40px', textAlign: 'right', fontSize: '0.9rem'}}>{item.soh}%</span>
                        </div>
                      </td>
                      <td>
                        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                           <span style={{color: 'var(--muted)'}}>{item.rul} cycles</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getSeverityClass(item.severity)}`} style={{fontSize: '0.7em', padding: '4px 8px'}}>
                          {item.severity}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="4" style={{textAlign: 'center', padding: '32px', color: 'var(--muted)'}}>
                        No batteries found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  )
}
