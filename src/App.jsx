import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import ProtectedModule from './components/ProtectedModule'
import Login from './pages/Login'
import FlightDynamics from './pages/FlightDynamics'
import DataAccess from './pages/dmc/DataAccess'
import DataAccessUpload from './pages/dmc/DataAccessUpload'
import DataAccessDetail from './pages/dmc/DataAccessDetail'
import DmcDataParsing from './pages/dmc/DataParsing'
import DataParsingParameters from './pages/dmc/DataParsingParameters'
import DataVisualization from './pages/DataVisualization'
import SDInstrumentRestoration from './pages/SDInstrumentRestoration'
import PersonalCenter from './pages/PersonalCenter'

function App() {
  const { user } = useAuth()

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/flight-dynamics" replace />} />
        <Route
          path="flight-dynamics"
          element={
            <ProtectedModule moduleId="flight-dynamics">
              <FlightDynamics />
            </ProtectedModule>
          }
        />
        <Route
          path="data-acquisition"
          element={
            <ProtectedModule moduleId="data-acquisition">
              <DataAccess />
            </ProtectedModule>
          }
        />
        <Route
          path="data-acquisition/upload"
          element={
            <ProtectedModule moduleId="data-acquisition">
              <DataAccessUpload />
            </ProtectedModule>
          }
        />
        <Route
          path="data-acquisition/detail"
          element={
            <ProtectedModule moduleId="data-acquisition">
              <DataAccessDetail />
            </ProtectedModule>
          }
        />
        <Route
          path="data-parsing"
          element={
            <ProtectedModule moduleId="data-parsing">
              <DmcDataParsing />
            </ProtectedModule>
          }
        />
        <Route
          path="data-parsing/parameters"
          element={
            <ProtectedModule moduleId="data-parsing">
              <DataParsingParameters />
            </ProtectedModule>
          }
        />
        <Route
          path="data-visualization"
          element={
            <ProtectedModule moduleId="data-visualization">
              <DataVisualization />
            </ProtectedModule>
          }
        />
        <Route
          path="sd-instrument"
          element={
            <ProtectedModule moduleId="sd-instrument">
              <Navigate to="/data-visualization" replace state={{ view: 'sd' }} />
            </ProtectedModule>
          }
        />
        <Route path="personal-center" element={<PersonalCenter />} />
      </Route>
      <Route path="/login" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
