import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiMail, FiLock, FiEye, FiEyeOff, FiActivity } from 'react-icons/fi'

export default function LoginAdmin() {
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')

  const { connexion } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')
    setChargement(true)

    const result = await connexion(email, motDePasse)

    if (result.succes) {
      if (result.utilisateur.role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        setErreur('Accès refusé. Vous n\'êtes pas administrateur.')
      }
    } else {
      setErreur(result.message)
    }

    setChargement(false)
  }

  return (
    <div className="min-h-screen flex">

      {/* COLONNE GAUCHE - Branding Admin */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-dark-900 to-dark-800 
                      flex-col justify-between p-12 relative overflow-hidden">

        {/* Pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, #ffffff 0px, #ffffff 1px,
              transparent 1px, transparent 20px
            )`
          }}
        />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
            <FiActivity className="text-white text-xl" />
          </div>
          <span className="text-white text-2xl font-bold">GymPro</span>
        </div>

        {/* Centre */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary-500 bg-opacity-20
                          border border-primary-500 border-opacity-40
                          rounded-full px-4 py-2 mb-6">
            <span className="text-primary-500 text-sm font-semibold">
              Espace Administrateur
            </span>
          </div>

          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Gérez votre salle
            <br />
            <span className="text-primary-500">efficacement</span>
          </h1>

          <p className="text-gray-400 text-lg leading-relaxed mb-10">
            Accédez à votre tableau de bord et gérez
            tous les aspects de votre salle de sport.
          </p>

          {/* Features */}
          <div className="flex flex-col gap-4">
            {[
              { icon: '📊', title: 'Tableau de bord complet', desc: 'Statistiques en temps réel' },
              { icon: '👥', title: 'Gestion des membres', desc: 'Suivi des abonnements' },
              { icon: '📅', title: 'Planning intelligent', desc: 'Réservations automatisées' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-500 bg-opacity-20
                                rounded-xl flex items-center justify-center text-xl">
                  {f.icon}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{f.title}</p>
                  <p className="text-gray-400 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 relative z-10">
          {[
            { value: '248', label: 'Membres' },
            { value: '187', label: 'Abonnements' },
            { value: '8', label: 'Séances/jour' },
          ].map((s, i) => (
            <div key={i} className="bg-white bg-opacity-10 rounded-xl px-4 py-3 text-center">
              <p className="text-white text-xl font-bold">{s.value}</p>
              <p className="text-gray-400 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* COLONNE DROITE - Formulaire */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">

          {/* Logo mobile */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <FiActivity className="text-white" />
            </div>
            <span className="text-dark-800 text-xl font-bold">GymPro Admin</span>
          </div>

          {/* Badge admin */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 bg-primary-50 
                            border border-primary-100 rounded-full px-4 py-2">
              <span className="text-primary-500 text-sm font-semibold">
                🔐 Accès Administrateur
              </span>
            </div>
          </div>

          {/* Titre */}
          <div className="mb-8 text-center">
            <h2 className="text-dark-800 text-3xl font-bold mb-2">Connexion Admin</h2>
            <p className="text-dark-400 text-base">
              Accédez à votre espace administrateur
            </p>
          </div>

          {/* Erreur */}
          {erreur && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-6">
              <p className="text-red-500 text-sm font-medium">❌ {erreur}</p>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Email */}
            <div>
              <label className="block text-dark-800 text-sm font-semibold mb-2">
                Adresse email
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2
                                   text-dark-200 text-lg" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@gympro.com"
                  required
                  className="input-field pl-12"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-dark-800 text-sm font-semibold mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2
                                   text-dark-200 text-lg" />
                <input
                  type={afficherMdp ? 'text' : 'password'}
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="input-field pl-12 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setAfficherMdp(!afficherMdp)}
                  className="absolute right-4 top-1/2 -translate-y-1/2
                             text-dark-200 hover:text-dark-400 transition-colors"
                >
                  {afficherMdp ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Bouton connexion */}
            <button
              type="submit"
              disabled={chargement}
              className="btn-primary w-full h-12 flex items-center 
                         justify-center gap-2 mt-2"
            >
              {chargement ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent
                                  rounded-full animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                '🔐 Se connecter en tant qu\'admin'
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-dark-100" />
              <span className="text-dark-200 text-sm">ou</span>
              <div className="flex-1 h-px bg-dark-100" />
            </div>

            {/* Lien membre */}
            <div className="bg-dark-50 border border-dark-100 rounded-xl p-4 text-center">
              <p className="text-dark-400 text-sm mb-1">Vous êtes membre ?</p>
              <Link
                to="/login"
                className="text-primary-500 text-sm font-semibold hover:underline"
              >
                Accès espace membre →
              </Link>
            </div>

          </form>

          {/* Footer */}
          <p className="text-center text-dark-200 text-xs mt-8">
            © 2026 GymPro. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  )
}