import axios from 'axios'

// URL de base du backend
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Instance axios configurée
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur requête - ajoute le token automatiquement
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Intercepteur réponse - gère les erreurs globalement
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('utilisateur')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Services Auth ────────────────────────────────────
export const authService = {
  inscription: (data) => api.post('/auth/inscription', data),
  connexion: (data) => api.post('/auth/connexion', data),
  obtenirProfil: () => api.get('/auth/profil'),
  mettreAJourProfil: (data) => api.put('/auth/profil', data),
  changerMotDePasse: (data) => api.put('/auth/changer-mot-de-passe', data),
}

// ─── Services Membres ─────────────────────────────────
export const membresService = {
  lister: (params) => api.get('/membres', { params }),
  obtenir: (id) => api.get(`/membres/${id}`),
  creer: (data) => api.post('/membres', data),
  modifier: (id, data) => api.put(`/membres/${id}`, data),
  desactiver: (id) => api.delete(`/membres/${id}`),
}

// ─── Services Abonnements ─────────────────────────────
export const abonnementsService = {
  listerPlans: () => api.get('/abonnements/plans'),
  creerPlan: (data) => api.post('/abonnements/plans', data),
  lister: (params) => api.get('/abonnements', { params }),
  creer: (data) => api.post('/abonnements', data),
  modifierStatut: (id, statut) => api.put(`/abonnements/${id}/statut`, { statut }),
  listerPaiements: (params) => api.get('/abonnements/paiements', { params }),
}

// ─── Services Coachs ──────────────────────────────────
export const coachsService = {
  lister: () => api.get('/coachs'),
  obtenir: (id) => api.get(`/coachs/${id}`),
  creer: (data) => api.post('/coachs', data),
  modifier: (id, data) => api.put(`/coachs/${id}`, data),
  donnerAvis: (id, data) => api.post(`/coachs/${id}/avis`, data),
}

// ─── Services Planning ────────────────────────────────
export const planningService = {
  listerCours: (params) => api.get('/planning/cours', { params }),
  creerCours: (data) => api.post('/planning/cours', data),
  obtenirPlanning: (params) => api.get('/planning', { params }),
  creerSession: (data) => api.post('/planning/sessions', data),
  reserver: (sessionId) => api.post(`/planning/sessions/${sessionId}/reserver`),
  annulerReservation: (sessionId) => api.delete(`/planning/sessions/${sessionId}/reserver`),
  mesReservations: () => api.get('/planning/mes-reservations'),
  listeParticipants: (sessionId) => api.get(`/planning/sessions/${sessionId}/participants`),
  marquerPresence: (sessionId, data) => api.patch(`/planning/sessions/${sessionId}/presence`, data),
}

// ─── Services Dashboard ───────────────────────────────
export const dashboardService = {
  obtenirStats: () => api.get('/dashboard'),
}

export default api