import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { CognitiveProvider } from './context/CognitiveContext.jsx'
import Landing from './pages/Landing'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Practice from './pages/Practice'
import Insights from './pages/Insights'
import History from './pages/History'

function ProtectedRoute({ children }) {
  return children
}

function AppRoutes() {
  const location = useLocation()
  return (
    <Routes location={location}>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/practice" element={<ProtectedRoute><Practice /></ProtectedRoute>} />
      <Route path="/insights" element={<ProtectedRoute><Insights /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
      <Route path="/roadmap" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CognitiveProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CognitiveProvider>
    </AuthProvider>
  )
}

