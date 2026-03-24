import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { EvConnectionProvider } from './context/EvConnectionContext'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <EvConnectionProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </EvConnectionProvider>
    </AuthProvider>
  </React.StrictMode>
)
