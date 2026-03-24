import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import TopBar from './components/TopBar'
import { useAuth } from './context/AuthContext'
import { useEvConnection } from './context/EvConnectionContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import UploadData from './pages/UploadData'
import PipelineHistory from './pages/PipelineHistory'
import BatteryDetail from './pages/BatteryDetail'
import ConnectVehicle from './pages/ConnectVehicle'
import InsuranceEnterprise from './pages/InsuranceEnterprise'
import LandingPage from './pages/LandingPage'

function Protected({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function RequireConnection({ children }) {
  const { isConnected, isConnecting } = useEvConnection()
  
  if (isConnecting) {
    return (
      <main className="page">
        <h2 className="page-title">Connecting to EV…</h2>
        <div className="banner">Loading EV telemetry input stream. Data will appear after connection completes.</div>
      </main>
    )
  }

  if (!isConnected) {
    return <Navigate to="/connect-vehicle" replace />
  }

  return children
}

function RequireInsuranceRole({ children }) {
  const { role } = useAuth()
  return role === 'Insurance Enterprise' ? children : <Navigate to="/dashboard" replace />
}

function RequireNonInsuranceRole({ children }) {
  const { role } = useAuth()
  return role !== 'Insurance Enterprise' ? children : <Navigate to="/insurance" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="*"
        element={
          <Protected>
            <div className="app-shell">
              <div className="site-title-top-left">EV Battery Health</div>
              <TopBar />
              <Navbar />
              <div className="app-content">
                <Routes>
                  <Route path="/connect-vehicle" element={<ConnectVehicle />} />
                  <Route path="/dashboard" element={<RequireNonInsuranceRole><RequireConnection><Dashboard /></RequireConnection></RequireNonInsuranceRole>} />
                  <Route path="/upload" element={<RequireNonInsuranceRole><RequireConnection><UploadData /></RequireConnection></RequireNonInsuranceRole>} />
                  <Route path="/history" element={<RequireNonInsuranceRole><RequireConnection><PipelineHistory /></RequireConnection></RequireNonInsuranceRole>} />
                  <Route path="/battery/:id" element={<RequireNonInsuranceRole><RequireConnection><BatteryDetail /></RequireConnection></RequireNonInsuranceRole>} />
                  <Route path="/insurance" element={<RequireConnection><RequireInsuranceRole><InsuranceEnterprise /></RequireInsuranceRole></RequireConnection>} />
                  <Route path="*" element={<Navigate to="/insurance" replace />} />
                </Routes>
              </div>
            </div>
          </Protected>
        }
      />
    </Routes>
  )
}
