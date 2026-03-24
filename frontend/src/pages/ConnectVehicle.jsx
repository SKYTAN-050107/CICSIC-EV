import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEvConnection } from '../context/EvConnectionContext'
import { useAuth } from '../context/AuthContext'

export default function ConnectVehicle() {
  const [inputVehicleId, setInputVehicleId] = useState('b001')
  const { isConnected, isConnecting, connectionStatus, vehicleId, connectedAt, connectVehicle, disconnectVehicle } = useEvConnection()
  const { role } = useAuth()
  const navigate = useNavigate()

  const destination = role === 'Insurance Enterprise' ? '/insurance' : '/dashboard'

  const onConnect = async (e) => {
    e.preventDefault()
    if (!inputVehicleId.trim()) return
    await connectVehicle(inputVehicleId.trim())
    navigate(destination)
  }

  return (
    <main className="page">
      <h2 className="page-title">Connect Vehicle Input</h2>
      <p className="page-subtitle">All telemetry-based pages remain locked until EV connection is established.</p>

      <section className="card" style={{ maxWidth: 620 }}>
        {!isConnected ? (
          <form className="stack" onSubmit={onConnect}>
            <label>
              <div className="card-title">Vehicle / Cell ID</div>
              <input className="input" value={inputVehicleId} onChange={(e) => setInputVehicleId(e.target.value)} placeholder="e.g. b001" />
            </label>
            <button className="button" type="submit" disabled={isConnecting}>
              {isConnecting ? (
                 <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <span className="sc-spinner" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                   {connectionStatus || 'Initiating Connection…'}
                 </span>
              ) : 'Connect EV'}
            </button>
            {isConnecting && (
              <div className="banner" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <strong>Establishing Secure Handshake</strong>
                <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                  {connectionStatus || 'Resolving vehicle telemetry endpoint...'}
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 8, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '60%', background: '#00e5a0', animation: 'progress 3s ease-in-out infinite' }} />
                </div>
              </div>
            )}
            <style>{`
              @keyframes progress {
                0% { width: 0%; transform: translateX(-100%); }
                50% { width: 40%; }
                100% { width: 100%; transform: translateX(100%); }
              }
              @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
          </form>
        ) : (
          <div className="stack">
            <div className="banner">EV connected successfully.</div>
            <div className="mono">Connected Vehicle: {vehicleId}</div>
            <div className="mono">Connected At: {connectedAt}</div>
            <div className="toolbar">
              <button className="button" onClick={() => navigate(destination)}>
                {role === 'Insurance Enterprise' ? 'Open Insurance Workspace' : 'Open Dashboard'}
              </button>
              <button className="button ghost" onClick={disconnectVehicle}>Disconnect EV</button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
