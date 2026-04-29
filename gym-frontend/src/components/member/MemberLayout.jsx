import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  FiHome, FiCreditCard, FiCalendar,
  FiBookmark, FiUser, FiActivity,
  FiBell, FiLogOut, FiMenu, FiX
} from 'react-icons/fi'

const navItems = [
  { path: '/membre/dashboard', icon: <FiHome />, label: 'Accueil' },
  { path: '/membre/abonnement', icon: <FiCreditCard />, label: 'Mon Abonnement' },
  { path: '/membre/planning', icon: <FiCalendar />, label: 'Cours & Planning' },
  { path: '/membre/reservations', icon: <FiBookmark />, label: 'Mes Réservations' },
  { path: '/membre/profil', icon: <FiUser />, label: 'Mon Profil' },
]

export default function MemberLayout({ children, titre }) {
  const [sidebarOuvert, setSidebarOuvert] = useState(false)
  const { utilisateur, deconnexion } = useAuth()
  const location = useLocation()

  const initiales = utilisateur
    ? `${utilisateur.nom[0]}${utilisateur.prenom[0]}`
    : 'MB'

  return (
    <div className="min-h-screen bg-dark-50 flex">

      {/* Overlay mobile */}
      {sidebarOuvert && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOuvert(false)}
        />
      )}

      {/* ─── SIDEBAR ──────────────────────────────────── */}
      <aside className={`fixed top-0 left-0 h-full w-60 bg-white border-r border-dark-100
                         shadow-sm z-30 flex flex-col transition-transform duration-300
                         ${sidebarOuvert ? 'translate-x-0' : '-translate-x-full'}
                         lg:translate-x-0 lg:static lg:z-auto`}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-dark-100">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <FiActivity className="text-white text-lg" />
          </div>
          <span className="text-dark-800 text-lg font-bold">GymPro</span>
          <button
            className="ml-auto lg:hidden text-dark-400"
            onClick={() => setSidebarOuvert(false)}
          >
            <FiX />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map((item) => {
            const actif = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOuvert(false)}
                className={`flex items-center gap-3 px-3 h-11 rounded-lg
                            text-sm font-medium transition-all
                            ${actif
                    ? 'bg-primary-50 text-primary-500 border-l-4 border-primary-500 pl-2'
                    : 'text-dark-400 hover:bg-dark-50 hover:text-dark-800'
                  }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Membre info bas */}
        <div className="px-4 py-4 border-t border-dark-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-br from-secondary-500 to-primary-500
                            rounded-full flex items-center justify-center
                            text-white text-sm font-bold flex-shrink-0">
              {initiales}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-dark-800 text-sm font-semibold truncate">
                {utilisateur?.nom} {utilisateur?.prenom}
              </p>
              <p className="text-dark-400 text-xs">Membre</p>
            </div>
          </div>
          <button
            onClick={deconnexion}
            className="flex items-center gap-2 text-red-500 text-sm
                       hover:bg-red-50 w-full px-3 py-2 rounded-lg transition-colors">
            <FiLogOut />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ─── CONTENU PRINCIPAL ────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="h-16 bg-white border-b border-dark-100
                           flex items-center px-6 gap-4 sticky top-0 z-10">
          <button
            className="lg:hidden text-dark-400 text-xl"
            onClick={() => setSidebarOuvert(true)}
          >
            <FiMenu />
          </button>

          <div>
            <h1 className="text-dark-800 text-xl font-bold">{titre}</h1>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <button className="relative w-9 h-9 bg-dark-50 rounded-lg
                               flex items-center justify-center text-dark-400
                               hover:bg-dark-100 transition-colors">
              <FiBell />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <div className="w-9 h-9 bg-gradient-to-br from-secondary-500 to-primary-500
                            rounded-full flex items-center justify-center
                            text-white text-sm font-bold cursor-pointer">
              {initiales}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}