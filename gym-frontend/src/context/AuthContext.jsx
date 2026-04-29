import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [utilisateur, setUtilisateur] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(null)

  // Charger l'utilisateur depuis localStorage au démarrage
  useEffect(() => {
    const tokenStocke = localStorage.getItem('token')
    const utilisateurStocke = localStorage.getItem('utilisateur')

    if (tokenStocke && utilisateurStocke) {
      setToken(tokenStocke)
      setUtilisateur(JSON.parse(utilisateurStocke))
    }
    setLoading(false)
  }, [])

  // Connexion
  const connexion = async (email, motDePasse) => {
    try {
      const response = await authService.connexion({
        email,
        mot_de_passe: motDePasse
      })
      const { token, utilisateur } = response.data

      console.log('Utilisateur connecté:', utilisateur)
      localStorage.setItem('token', token)
      localStorage.setItem('utilisateur', JSON.stringify(utilisateur))

      setToken(token)
      setUtilisateur(utilisateur)

      return { succes: true, utilisateur }
    } catch (error) {
      return {
        succes: false,
        message: error.response?.data?.message || 'Erreur de connexion'
      }
    }
  }

  // Inscription
  const inscription = async (data) => {
    try {
      const response = await authService.inscription(data)
      const { token, utilisateur } = response.data

      localStorage.setItem('token', token)
      localStorage.setItem('utilisateur', JSON.stringify(utilisateur))

      setToken(token)
      setUtilisateur(utilisateur)

      return { succes: true, utilisateur }
    } catch (error) {
      return {
        succes: false,
        message: error.response?.data?.message || 'Erreur inscription'
      }
    }
  }

  // Déconnexion
  const deconnexion = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('utilisateur')
    setToken(null)
    setUtilisateur(null)
    window.location.href = '/login'
  }

  // Vérifier si connecté
  const estConnecte = () => !!token && !!utilisateur

  // Vérifier le rôle
 const estAdmin = () => {
  if (!utilisateur) return false
  return utilisateur.role === 'admin' || utilisateur.role_id === 1
}

const estMembre = () => {
  if (!utilisateur) return false
  return utilisateur.role === 'membre' || utilisateur.role_id === 3
}
  const value = {
    utilisateur,
    token,
    loading,
    connexion,
    inscription,
    deconnexion,
    estConnecte,
    estAdmin,
    estMembre,
    
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-dark-400 font-medium">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext