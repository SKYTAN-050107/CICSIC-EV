import { createContext, useContext, useMemo, useState } from 'react'

const EvConnectionContext = createContext(null)

export function EvConnectionProvider({ children }) {
  const [vehicleId, setVehicleId] = useState(localStorage.getItem('vehicleId') || '')
  const [isConnected, setIsConnected] = useState(Boolean(localStorage.getItem('evConnected')))
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('')
  const [connectedAt, setConnectedAt] = useState(localStorage.getItem('connectedAt') || '')

  const connectVehicle = async (nextVehicleId) => {
    setIsConnecting(true)
    
    // Simulate connection phases
    setConnectionStatus('Handshaking with EV Gateway...')
    await new Promise((r) => setTimeout(r, 1200))
    
    setConnectionStatus('Identifying Battery Pack...')
    await new Promise((r) => setTimeout(r, 1200))

    setConnectionStatus('Running RUL Prediction Model...')
    await new Promise((r) => setTimeout(r, 1500))

    setConnectionStatus('Computing SOH & Risk Metrics...')
    await new Promise((r) => setTimeout(r, 1000))

    const ts = new Date().toISOString()
    setVehicleId(nextVehicleId)
    setIsConnected(true)
    setConnectedAt(ts)
    setIsConnecting(false)
    setConnectionStatus('')
    
    localStorage.setItem('vehicleId', nextVehicleId)
    localStorage.setItem('evConnected', '1')
    localStorage.setItem('connectedAt', ts)
  }

  const disconnectVehicle = () => {
    setVehicleId('')
    setIsConnected(false)
    setConnectedAt('')
    setConnectionStatus('')
    localStorage.removeItem('vehicleId')
    localStorage.removeItem('evConnected')
    localStorage.removeItem('connectedAt')
  }

  const value = useMemo(() => ({
    vehicleId,
    isConnected,
    isConnecting,
    connectionStatus,
    connectedAt,
    connectVehicle,
    disconnectVehicle,
  }), [vehicleId, isConnected, isConnecting, connectionStatus, connectedAt])

  return <EvConnectionContext.Provider value={value}>{children}</EvConnectionContext.Provider>
}

export function useEvConnection() {
  const ctx = useContext(EvConnectionContext)
  if (!ctx) throw new Error('useEvConnection must be used inside EvConnectionProvider')
  return ctx
}
