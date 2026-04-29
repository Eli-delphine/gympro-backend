import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Pages Auth
import Login from './pages/auth/Login'
import LoginAdmin from './pages/auth/LoginAdmin'
import Register from './pages/auth/Register'

// Pages Public
import Landing from './pages/public/Landing'

// Pages Admin
import AdminDashboard from './pages/admin/Dashboard'
import AdminMembres from './pages/admin/Membres'
import AdminCoachs from './pages/admin/Coachs'
import AdminPlanning from './pages/admin/Planning'
import AdminAbonnements from './pages/admin/Abonnements'
import AdminPaiements from './pages/admin/Paiements'
import AdminParametres from './pages/admin/Parametres'

// Pages Member
import MemberDashboard from './pages/member/Dashboard'
import MemberAbonnement from './pages/member/Abonnement'
import MemberPlanning from './pages/member/Planning'
import MemberReservations from './pages/member/Reservations'
import MemberProfil from './pages/member/Profil'

// Protection routes admin
function RouteAdmin({ children }) {
  const { estConnecte, estAdmin } = useAuth()
  if (!estConnecte()) return <Navigate to="/login-admin" />
  if (!estAdmin()) return <Navigate to="/membre/dashboard" />
  return children
}

// Protection routes membre
function RouteMembre({ children }) {
  const { estConnecte } = useAuth()
  if (!estConnecte()) return <Navigate to="/login" />
  return children
}

function App() {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/login-admin" element={<LoginAdmin />} />
      <Route path="/inscription" element={<Register />} />

      {/* Routes Admin protégées */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" />} />
      <Route path="/admin/dashboard" element={
        <RouteAdmin><AdminDashboard /></RouteAdmin>
      } />
      <Route path="/admin/membres" element={
        <RouteAdmin><AdminMembres /></RouteAdmin>
      } />
      <Route path="/admin/coachs" element={
        <RouteAdmin><AdminCoachs /></RouteAdmin>
      } />
      <Route path="/admin/planning" element={
        <RouteAdmin><AdminPlanning /></RouteAdmin>
      } />
      <Route path="/admin/abonnements" element={
        <RouteAdmin><AdminAbonnements /></RouteAdmin>
      } />
      <Route path="/admin/paiements" element={
        <RouteAdmin><AdminPaiements /></RouteAdmin>
      } />
      <Route path="/admin/parametres" element={
        <RouteAdmin><AdminParametres /></RouteAdmin>
      } />

      {/* Routes Membre protégées */}
      <Route path="/membre" element={<Navigate to="/membre/dashboard" />} />
      <Route path="/membre/dashboard" element={
        <RouteMembre><MemberDashboard /></RouteMembre>
      } />
      <Route path="/membre/abonnement" element={
        <RouteMembre><MemberAbonnement /></RouteMembre>
      } />
      <Route path="/membre/planning" element={
        <RouteMembre><MemberPlanning /></RouteMembre>
      } />
      <Route path="/membre/reservations" element={
        <RouteMembre><MemberReservations /></RouteMembre>
      } />
      <Route path="/membre/profil" element={
        <RouteMembre><MemberProfil /></RouteMembre>
      } />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App