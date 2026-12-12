import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { Register } from './pages/Register'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { CreateTrip } from './pages/CreateTrip'
import { TripView } from './pages/TripView'
import { Explore } from './pages/Explore'
import { TripHistory } from './pages/TripHistory'
import { PageTransitionProvider } from './components/PageTransition'
import { BeachBorder } from './components/BeachBorder'
import { AirplaneCursor } from './components/AirplaneCursor'
import './index.css'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function AppLayout() {
  const { pathname } = useLocation()
  const showBeach = !['/', '/login', '/register'].includes(pathname)

  return (
    <div className={`app-shell${showBeach ? ' app-shell-with-beach' : ''}`}>
      <main className="app-content">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/create-trip" element={<ProtectedRoute><CreateTrip /></ProtectedRoute>} />
          <Route path="/trip/:tripId" element={<ProtectedRoute><TripView /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><TripHistory /></ProtectedRoute>} />
        </Routes>
      </main>
      {showBeach && <BeachBorder />}
    </div>
  )
}

function App() {
  return (
    <Router>
      <PageTransitionProvider>
        <AppLayout />
        <AirplaneCursor />
      </PageTransitionProvider>
    </Router>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
