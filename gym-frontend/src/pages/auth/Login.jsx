import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiMail, FiLock, FiEye, FiEyeOff, FiActivity } from 'react-icons/fi'

export default function Login() {
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [souvenir, setSouvenir] = useState(false)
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
        navigate('/membre/dashboard')
      }
    } else {
      setErreur(result.message)
    }

    setChargement(false)
  }

  return (
    <div className="min-h-screen flex">

      {/* COLONNE GAUCHE - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-dark-900 to-dark-800 flex-col justify-between p-12 relative overflow-hidden">

        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              #ffffff 0px,
              #ffffff 1px,
              transparent 1px,
              transparent 20px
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
              Espace Membre
            </span>
          </div>

          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Bon retour
            <br />
            <span className="text-secondary-500">chez GymPro !</span>
          </h1>

          <p className="text-gray-400 text-lg leading-relaxed mb-10">
            Connectez-vous pour accéder à vos cours,
            réservations et suivre votre progression.
          </p>

          {/* Features */}
          <div className="flex flex-col gap-4">
            {[
              { icon: '📅', title: 'Réservation facile', desc: 'Réservez vos cours en 1 clic' },
              { icon: '📊', title: 'Suivi personnalisé', desc: 'Votre progression en temps réel' },
              { icon: '⭐', title: 'Coachs certifiés', desc: 'Des experts à votre service' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-secondary-500 bg-opacity-20 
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

        {/* Stats bas */}
        <div className="flex gap-6 relative z-10">
          {[
            { value: '500+', label: 'Membres actifs' },
            { value: '30+', label: 'Cours' },
            { value: '15+', label: 'Coachs' },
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
            <span className="text-dark-800 text-xl font-bold">GymPro</span>
          </div>

          {/* Titre */}
          <div className="mb-8">
            <h2 className="text-dark-800 text-3xl font-bold mb-2">Connexion</h2>
            <p className="text-dark-400 text-base">
              Accédez à votre espace membre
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
                  placeholder="jean@gmail.com"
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

            {/* Options */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={souvenir}
                  onChange={(e) => setSouvenir(e.target.checked)}
                  className="w-4 h-4 accent-primary-500"
                />
                <span className="text-dark-400 text-sm">Se souvenir de moi</span>
              </label>
              <Link
                to="/mot-de-passe-oublie"
                className="text-primary-500 text-sm font-medium hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            {/* Bouton connexion */}
            <button
              type="submit"
              disabled={chargement}
              className="btn-primary w-full h-12 flex items-center justify-center gap-2 mt-2"
            >
              {chargement ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent 
                                  rounded-full animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter →'
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-dark-100" />
              <span className="text-dark-200 text-sm">ou</span>
              <div className="flex-1 h-px bg-dark-100" />
            </div>

            {/* Lien inscription */}
            <div className="bg-dark-50 border border-dark-100 rounded-xl p-4 text-center">
              <p className="text-dark-400 text-sm mb-1">Pas encore membre ?</p>
              <Link
                to="/inscription"
                className="text-primary-500 text-sm font-semibold hover:underline"
              >
                Créer un compte gratuitement →
              </Link>
            </div>

            {/* Lien admin */}
            <p className="text-center text-dark-200 text-sm">
              Vous êtes administrateur ?{' '}
              <Link
                to="/login-admin"
                className="text-primary-500 font-medium hover:underline"
              >
                Accès espace admin →
              </Link>
            </p>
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