import { NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { gateway } from '../api/gateway'
import { useAuth } from '../context/AuthContext'
import { useEvConnection } from '../context/EvConnectionContext'

export default function Navbar() {
  const { role, logout } = useAuth()
  const { isConnected, vehicleId, disconnectVehicle } = useEvConnection()
  const [source, setSource] = useState('api')

  useEffect(() => {
    gateway.health().then((res) => setSource(res.__source || 'api'))
  }, [])

  return (
    <nav className="navbar">
      <div className="nav-brand">Secure EV Analytics</div>
      
      <div className="nav-links">
        {role !== 'Insurance Enterprise' ? (
          <>
            {!isConnected && <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/connect-vehicle">Connect Vehicle</NavLink>}
            {isConnected && (
              <>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/dashboard">Dashboard</NavLink>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/history">History</NavLink>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/upload">Upload Data</NavLink>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/battery/b001">Battery Detail</NavLink>
              </>
            )}
          </>
        ) : (
          <>
            {!isConnected && <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/connect-vehicle">Connect Vehicle</NavLink>}
            {isConnected && <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/insurance">Insurance</NavLink>}
          </>
        )}
      </div>

      <div className="nav-actions">
        <span className={`badge ${source}`}>{source.toUpperCase()}</span>
        <span className={`badge ${isConnected ? 'api' : 'mock'}`}>{isConnected ? `EV: ${vehicleId}` : 'EV: DISCONNECTED'}</span>
        <span className="nav-spacer">Role: {role}</span>
        {isConnected && <button className="button ghost" onClick={disconnectVehicle}>Disconnect</button>}
        <button className="button" onClick={logout}>Logout</button>
      </div>
    </nav>
  )
}
