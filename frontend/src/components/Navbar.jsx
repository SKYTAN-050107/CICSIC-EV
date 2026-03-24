import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEvConnection } from '../context/EvConnectionContext'

export default function Navbar() {
  const { role, logout } = useAuth()
  const { isConnected, disconnectVehicle } = useEvConnection()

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
        
        {isConnected && (
            <button 
              className="button ghost" 
              onClick={disconnectVehicle}
              style={{ padding: '6px 12px', fontSize: '0.8rem', whiteSpace: 'nowrap', border: '1px solid rgba(255,255,255,0.1)', marginLeft: '12px' }}
            >
              Disconnect
            </button>
          )}
          <button 
            className="button" 
            onClick={logout}
            style={{ padding: '6px 12px', fontSize: '0.8rem', marginLeft: '8px' }}
          >
            Logout
          </button>
      </div>
    </nav>
  )
}
