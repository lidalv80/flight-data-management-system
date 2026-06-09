import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { LogProvider } from './context/LogContext'
import { DmcProvider } from './context/DmcContext'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LogProvider>
          <DmcProvider>
            <App />
          </DmcProvider>
        </LogProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
