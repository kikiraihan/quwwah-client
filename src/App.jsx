import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import BottomNav from './components/BottomNav'
import DashboardPage from './pages/DashboardPage'
import AbsensiPage from './pages/AbsensiPage'
import ScoringPage from './pages/ScoringPage'
import RosterPage from './pages/RosterPage'
import StatsPage from './pages/StatsPage'
import LoginPage from './pages/LoginPage'
import MyStatsPage from './pages/MyStatsPage'
import './index.css'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="relative min-h-dvh bg-charcoal">
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Teacher-only */}
            <Route
              path="/"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/absensi"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <AbsensiPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/scoring"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <ScoringPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/roster"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <RosterPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stats"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <StatsPage />
                </ProtectedRoute>
              }
            />

            {/* Student / Parent */}
            <Route
              path="/mystats"
              element={
                <ProtectedRoute>
                  <MyStatsPage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* BottomNav shown when logged in */}
          <BottomNav />
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
