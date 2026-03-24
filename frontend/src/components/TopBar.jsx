import { useEffect, useState } from 'react'
import { gateway } from '../api/gateway'
import { useAuth } from '../context/AuthContext'
import { useEvConnection } from '../context/EvConnectionContext'

export default function TopBar() {
  const { role } = useAuth()
  const { isConnected, vehicleId } = useEvConnection()
  const [source, setSource] = useState('api')

  useEffect(() => {
    gateway.health().then((res) => setSource(res.__source || 'api'))
  }, [])

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: '12px 32px 0 32px',
      gap: '20px',
      fontSize: '0.8rem',
      color: 'rgba(255,255,255,0.6)',
      position: 'relative',
      zIndex: 10
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span className={`badge ${source}`} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{source.toUpperCase()}</span>
        <span className={`badge ${isConnected ? 'api' : 'mock'}`} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
          {isConnected ? `EV: ${vehicleId}` : 'EV: DISCONNECTED'}
        </span>
      </div>

      <div style={{ height: '16px', width: '1px', background: 'rgba(255,255,255,0.1)' }} />
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', opacity: 0.7 }}>Role:</span>
        <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 500 }}>{role}</span>
      </div>
    </div>
  )
}