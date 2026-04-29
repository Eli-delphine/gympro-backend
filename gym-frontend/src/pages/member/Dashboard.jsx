import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import MemberLayout from '../../components/member/MemberLayout'
import { useAuth } from '../../context/AuthContext'
import { planningService, abonnementsService } from '../../services/api'
import {
  FiCalendar, FiClock, FiMapPin,
  FiUser, FiTrendingUp, FiAlertCircle,
  FiBookmark
} from 'react-icons/fi'

export default function MemberDashboard() {
  const { utilisateur } = useAuth()
  const [reservations, setReservations] = useState([])
  const [abonnement, setAbonnement] = useState(null)
  const [sessions, setSessions] = useState([])
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    chargerDonnees()
  }, [])

  const chargerDonnees = async () => {
    try {
      setChargement(true)
      const [resRes, abosRes, sessionsRes] = await Promise.all([
        planningService.mesReservations(),
        abonnementsService.lister(),
        planningService.obtenirPlanning({
          date_debut: new Date().toISOString().split('T')[0],
          date_fin: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            .toISOString().split('T')[0]
        })
      ])

      setReservations(resRes.data.reservations || [])

      const abosActifs = abosRes.data.abonnements?.filter(
        a => a.statut === 'actif'
      )
      setAbonnement(abosActifs?.[0] || null)
      setSessions(sessionsRes.data.sessions?.slice(0, 5) || [])
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }

  const reservationsAVenir = reservations.filter(
    r => r.statut === 'confirmee' &&
      new Date(r.date_debut) > new Date()
  ).slice(0, 3)

  const joursRestants = abonnement
    ? Math.max(0, Math.ceil(
      (new Date(abonnement.date_fin) - new Date()) / (1000 * 60 * 60 * 24)
    ))
    : 0

  const prenom = utilisateur?.prenom || 'Membre'

  if (chargement) {
    return (
      <MemberLayout titre="Accueil">
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-primary-500
                          border-t-transparent rounded-full animate-spin" />
        </div>
      </MemberLayout>
    )
  }

  return (
    <MemberLayout titre="Accueil">
      <div className="flex flex-col gap-6">

        {/* ─── BIENVENUE ──────────────────────────────── */}
        <div className="bg-gradient-to-r from-dark-900 to-dark-800
                        rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg, #ffffff 0px, #ffffff 1px,
                transparent 1px, transparent 20px
              )`
            }}
          />
          <div className="relative z-10">
            <p className="text-gray-400 text-sm mb-1">Bon retour 👋</p>
            <h2 className="text-2xl font-bold mb-1">
              Bonjour, {prenom} !
            </h2>
            <p className="text-gray-400 text-sm">
              {new Date().toLocaleDateString('fr-FR', {
                weekday: 'long', day: 'numeric',
                month: 'long', year: 'numeric'
              })}
            </p>
          </div>
        </div>

        {/* ─── CARTES RÉSUMÉ ──────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

          {/* Abonnement */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-primary-50 rounded-xl
                              flex items-center justify-center">
                <FiClock className="text-primary-500" />
              </div>
              {abonnement ? (
                <span className="badge-success">Actif</span>
              ) : (
                <span className="badge-danger">Inactif</span>
              )}
            </div>

            {abonnement ? (
              <>
                <p className="text-dark-800 text-xl font-bold mb-1">
                  {abonnement.plan_nom}
                </p>
                <div className="w-full h-1.5 bg-dark-100 rounded-full mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500
                               to-secondary-500 rounded-full"
                    style={{
                      width: `${Math.min(
                        (joursRestants / (abonnement.duree_jours || 30)) * 100, 100
                      )}%`
                    }}
                  />
                </div>
                <p className="text-dark-400 text-xs">
                  {joursRestants} jours restants
                </p>
              </>
            ) : (
              <div>
                <p className="text-dark-800 text-base font-bold mb-1">
                  Aucun abonnement
                </p>
                <Link to="/membre/abonnement"
                  className="text-primary-500 text-xs hover:underline">
                  Souscrire →
                </Link>
              </div>
            )}
          </div>

          {/* Réservations */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-secondary-50 rounded-xl
                              flex items-center justify-center">
                <FiCalendar className="text-secondary-500" />
              </div>
              <Link to="/membre/reservations"
                className="text-primary-500 text-xs hover:underline">
                Voir tout →
              </Link>
            </div>
            <p className="text-dark-800 text-3xl font-bold mb-1">
              {reservationsAVenir.length}
            </p>
            <p className="text-dark-400 text-sm">Réservations à venir</p>
            <div className="flex flex-col gap-1 mt-3">
              {reservationsAVenir.slice(0, 2).map((r, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />
                  <p className="text-dark-400 text-xs truncate">
                    {r.cours_nom} · {new Date(r.date_debut)
                      .toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Cours suivis */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-amber-50 rounded-xl
                              flex items-center justify-center">
                <FiTrendingUp className="text-amber-500" />
              </div>
            </div>
            <p className="text-dark-800 text-3xl font-bold mb-1">
              {reservations.filter(r => r.statut === 'presente').length}
            </p>
            <p className="text-dark-400 text-sm">Cours suivis ce mois</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-secondary-500 rounded-full" />
                <span className="text-dark-400 text-xs">
                  {reservations.filter(r => r.statut === 'presente').length} présences
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-red-500 rounded-full" />
                <span className="text-dark-400 text-xs">
                  {reservations.filter(r => r.statut === 'absente').length} absences
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── ALERTE EXPIRATION ──────────────────────── */}
        {abonnement && joursRestants <= 7 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4
                          flex items-center gap-3">
            <FiAlertCircle className="text-amber-500 text-xl flex-shrink-0" />
            <div className="flex-1">
              <p className="text-amber-800 text-sm font-semibold">
                Votre abonnement expire dans {joursRestants} jours
              </p>
              <p className="text-amber-600 text-xs">
                Renouvelez pour continuer à accéder à vos cours
              </p>
            </div>
            <Link to="/membre/abonnement"
              className="btn-primary h-8 px-4 text-xs flex-shrink-0">
              Renouveler
            </Link>
          </div>
        )}

        {/* ─── LIGNE 2 ────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Cours disponibles */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-dark-800 text-base font-bold">
                Cours disponibles cette semaine
              </h3>
              <Link to="/membre/planning"
                className="text-primary-500 text-sm hover:underline">
                Voir le planning →
              </Link>
            </div>

            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center
                              py-8 text-dark-200">
                <FiCalendar className="text-3xl mb-2" />
                <p className="text-sm">Aucune session cette semaine</p>
              </div>
            ) : (
              <div className="flex flex-col gap-0 divide-y divide-dark-100">
                {sessions.map((session, i) => {
                  const complet = session.inscrits >= session.places_disponibles
                  const placesRestantes = session.places_disponibles - session.inscrits

                  return (
                    <div key={i} className="flex items-center gap-4 py-3">
                      {/* Date */}
                      <div className="w-12 h-12 bg-dark-50 rounded-xl flex flex-col
                                      items-center justify-center flex-shrink-0">
                        <p className="text-dark-400 text-xs font-semibold">
                          {new Date(session.date_debut).toLocaleDateString('fr-FR', { weekday: 'short' }).toUpperCase()}
                        </p>
                        <p className="text-dark-800 text-lg font-bold leading-none">
                          {new Date(session.date_debut).getDate()}
                        </p>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-dark-800 text-sm font-semibold truncate">
                          {session.cours_nom}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1 text-dark-400 text-xs">
                            <FiClock className="text-xs" />
                            {new Date(session.date_debut).toLocaleTimeString('fr-FR', {
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                          <span className="flex items-center gap-1 text-dark-400 text-xs">
                            <FiUser className="text-xs" />
                            {session.coach_prenom}
                          </span>
                          <span className="flex items-center gap-1 text-dark-400 text-xs">
                            <FiMapPin className="text-xs" />
                            {session.salle}
                          </span>
                        </div>
                      </div>

                      {/* Places + bouton */}
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-xs font-semibold
                          ${complet ? 'text-red-500' :
                            placesRestantes <= 3 ? 'text-amber-500' :
                              'text-secondary-500'}`}>
                          {complet ? 'COMPLET' : `${placesRestantes} places`}
                        </span>
                        <button
                          disabled={complet}
                          className={`h-7 px-3 text-xs font-semibold rounded-lg
                            ${complet
                              ? 'bg-dark-50 text-dark-200 cursor-not-allowed'
                              : 'bg-primary-500 text-white hover:bg-primary-600'
                            }`}>
                          {complet ? 'Complet' : 'Réserver'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Mes réservations */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-dark-800 text-base font-bold">
                Mes réservations à venir
              </h3>
              <Link to="/membre/reservations"
                className="text-primary-500 text-sm hover:underline">
                Voir tout →
              </Link>
            </div>

            {reservationsAVenir.length === 0 ? (
              <div className="flex flex-col items-center justify-center
                              py-8 text-dark-200">
                <FiBookmark className="text-3xl mb-2" />
                <p className="text-sm">Aucune réservation à venir</p>
                <Link to="/membre/planning"
                  className="text-primary-500 text-xs mt-2 hover:underline">
                  Réserver un cours →
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {reservationsAVenir.map((r, i) => (
                  <div key={i}
                    className="bg-dark-50 rounded-xl p-4 border-l-4 border-primary-500">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-dark-800 text-sm font-bold">
                        {r.cours_nom}
                      </p>
                      <span className="badge-success text-xs">Confirmée</span>
                    </div>
                    <div className="flex items-center gap-4 text-dark-400 text-xs">
                      <span className="flex items-center gap-1">
                        <FiCalendar className="text-xs" />
                        {new Date(r.date_debut).toLocaleDateString('fr-FR')}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiClock className="text-xs" />
                        {new Date(r.date_debut).toLocaleTimeString('fr-FR', {
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiMapPin className="text-xs" />
                        {r.salle}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MemberLayout>
  )
}