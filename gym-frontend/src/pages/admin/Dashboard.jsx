import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { dashboardService } from '../../services/api'
import {
  FiUsers, FiCreditCard, FiDollarSign, FiCalendar,
  FiTrendingUp, FiTrendingDown, FiAlertCircle, FiClock,
  FiStar
} from 'react-icons/fi'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    const chargerStats = async () => {
      try {
        const response = await dashboardService.obtenirStats()
        setStats(response.data)
      } catch (error) {
        console.error('Erreur chargement stats:', error)
      } finally {
        setChargement(false)
      }
    }
    chargerStats()
  }, [])

  if (chargement) {
    return (
      <AdminLayout titre="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-primary-500 
                          border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    )
  }

  const carteStats = [
    {
      titre: 'Total Membres',
      valeur: stats?.stats?.membres?.total || 0,
      sousTitre: `+${stats?.stats?.membres?.nouveaux_ce_mois || 0} ce mois`,
      icon: <FiUsers />,
      couleurIcon: 'bg-primary-50 text-primary-500',
      tendance: 'hausse',
    },
    {
      titre: 'Abonnements Actifs',
      valeur: stats?.stats?.abonnements?.actifs || 0,
      sousTitre: `${stats?.stats?.abonnements?.expirent_bientot || 0} expirent bientôt`,
      icon: <FiCreditCard />,
      couleurIcon: 'bg-secondary-50 text-secondary-500',
      tendance: 'hausse',
    },
    {
      titre: 'Revenus du mois',
      valeur: `${(stats?.stats?.revenus?.ce_mois || 0).toLocaleString()} Ar`,
      sousTitre: `${stats?.stats?.revenus?.evolution_pct || 0}% vs mois dernier`,
      icon: <FiDollarSign />,
      couleurIcon: 'bg-amber-50 text-amber-500',
      tendance: stats?.stats?.revenus?.evolution_pct >= 0 ? 'hausse' : 'baisse',
    },
    {
      titre: 'Séances aujourd\'hui',
      valeur: stats?.stats?.seances_aujourd_hui || 0,
      sousTitre: `${stats?.stats?.coachs_actifs || 0} coachs actifs`,
      icon: <FiCalendar />,
      couleurIcon: 'bg-primary-50 text-primary-500',
      tendance: 'neutre',
    },
  ]

  return (
    <AdminLayout titre="Dashboard">
      <div className="flex flex-col gap-6">

        {/* ─── CARTES STATS ─────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {carteStats.map((carte, i) => (
            <div key={i} className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-dark-400 text-sm font-medium">{carte.titre}</p>
                <div className={`w-10 h-10 ${carte.couleurIcon} rounded-xl 
                                flex items-center justify-center text-lg`}>
                  {carte.icon}
                </div>
              </div>
              <p className="text-dark-800 text-2xl font-bold mb-2">{carte.valeur}</p>
              <div className="flex items-center gap-1">
                {carte.tendance === 'hausse' && (
                  <FiTrendingUp className="text-secondary-500 text-sm" />
                )}
                {carte.tendance === 'baisse' && (
                  <FiTrendingDown className="text-red-500 text-sm" />
                )}
                <p className={`text-xs font-medium
                  ${carte.tendance === 'hausse' ? 'text-secondary-500' : ''}
                  ${carte.tendance === 'baisse' ? 'text-red-500' : ''}
                  ${carte.tendance === 'neutre' ? 'text-dark-400' : ''}
                `}>
                  {carte.sousTitre}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── LIGNE 2 ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Sessions du jour */}
          <div className="lg:col-span-1 card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-dark-800 text-base font-bold">Sessions du jour</h3>
              <span className="text-primary-500 text-sm cursor-pointer hover:underline">
                Voir tout →
              </span>
            </div>

            {stats?.sessions_du_jour?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-dark-200">
                <FiCalendar className="text-3xl mb-2" />
                <p className="text-sm">Aucune session aujourd'hui</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {(stats?.sessions_du_jour || []).slice(0, 5).map((session, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 
                                          bg-dark-50 rounded-xl">
                    <span className="bg-primary-50 text-primary-500 text-xs 
                                     font-bold px-2 py-1 rounded-lg w-14 text-center
                                     flex-shrink-0">
                      {new Date(session.date_debut).toLocaleTimeString('fr-FR', {
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-dark-800 text-sm font-semibold truncate">
                        {session.cours_nom}
                      </p>
                      <p className="text-dark-400 text-xs">{session.coach_nom}</p>
                    </div>
                    <span className="text-dark-400 text-xs flex-shrink-0">
                      {session.inscrits}/{session.places_disponibles}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cours populaires */}
          <div className="lg:col-span-1 card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-dark-800 text-base font-bold">
                Cours populaires
              </h3>
              <span className="text-dark-400 text-xs">Ce mois</span>
            </div>

            {stats?.cours_populaires?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-dark-200">
                <FiTrendingUp className="text-3xl mb-2" />
                <p className="text-sm">Pas encore de données</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {(stats?.cours_populaires || []).map((cours, i) => (
                  <div key={i}>
                    <div className="flex justify-between mb-1">
                      <span className="text-dark-800 text-sm font-medium">
                        {cours.nom}
                      </span>
                      <span className="text-dark-400 text-xs">
                        {cours.nb_reservations} résa
                      </span>
                    </div>
                    <div className="h-2 bg-dark-100 rounded-full">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 
                                   to-secondary-500 rounded-full"
                        style={{
                          width: `${Math.min(
                            (cours.nb_reservations /
                              Math.max(...(stats?.cours_populaires || [])
                                .map(c => c.nb_reservations), 1)) * 100, 100
                          )}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Abonnements expirant */}
          <div className="lg:col-span-1 card p-5">
            <div className="flex items-center gap-2 mb-4">
              <FiAlertCircle className="text-amber-500" />
              <h3 className="text-dark-800 text-base font-bold">
                Expirent bientôt
              </h3>
            </div>
            <p className="text-dark-400 text-xs mb-4">Dans les 7 prochains jours</p>

            <div className="flex flex-col items-center justify-center py-6">
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center 
                              justify-center mb-3">
                <FiClock className="text-amber-500 text-2xl" />
              </div>
              <p className="text-dark-800 text-3xl font-bold mb-1">
                {stats?.stats?.abonnements?.expirent_bientot || 0}
              </p>
              <p className="text-dark-400 text-sm">abonnements</p>
            </div>
          </div>
        </div>

        {/* ─── LIGNE 3 ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Revenus mensuels */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-dark-800 text-base font-bold">
                Revenus des 6 derniers mois
              </h3>
            </div>

            {stats?.revenus_mensuels?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-dark-200">
                <FiDollarSign className="text-3xl mb-2" />
                <p className="text-sm">Pas encore de données</p>
              </div>
            ) : (
              <div className="flex items-end gap-3 h-40">
                {(stats?.revenus_mensuels || []).map((rev, i) => {
                  const maxRevenu = Math.max(
                    ...(stats?.revenus_mensuels || []).map(r => r.total)
                  )
                  const hauteur = maxRevenu > 0
                    ? (rev.total / maxRevenu) * 100
                    : 0

                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-dark-400 text-xs font-medium">
                        {(rev.total / 1000000).toFixed(1)}M
                      </span>
                      <div className="w-full relative" style={{ height: '100px' }}>
                        <div
                          className="absolute bottom-0 w-full bg-gradient-to-t 
                                     from-primary-500 to-secondary-500 rounded-t-lg
                                     transition-all duration-500"
                          style={{ height: `${hauteur}%` }}
                        />
                      </div>
                      <span className="text-dark-400 text-xs">
                        {rev.mois?.slice(5)}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Nouveaux membres */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-dark-800 text-base font-bold">
                Statistiques rapides
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  label: 'Nouveaux membres',
                  valeur: stats?.stats?.membres?.nouveaux_ce_mois || 0,
                  couleur: 'bg-primary-50 text-primary-500',
                  icon: <FiUsers />
                },
                {
                  label: 'Réservations ce mois',
                  valeur: stats?.stats?.reservations_ce_mois || 0,
                  couleur: 'bg-secondary-50 text-secondary-500',
                  icon: <FiCalendar />
                },
                {
                  label: 'Abonnements actifs',
                  valeur: stats?.stats?.abonnements?.actifs || 0,
                  couleur: 'bg-amber-50 text-amber-500',
                  icon: <FiCreditCard />
                },
                {
                  label: 'Coachs disponibles',
                  valeur: stats?.stats?.coachs_actifs || 0,
                  couleur: 'bg-primary-50 text-primary-500',
                  icon: <FiStar />
                },
              ].map((stat, i) => (
                <div key={i} className="bg-dark-50 rounded-xl p-4">
                  <div className={`w-9 h-9 ${stat.couleur} rounded-lg 
                                  flex items-center justify-center mb-3`}>
                    {stat.icon}
                  </div>
                  <p className="text-dark-800 text-2xl font-bold mb-1">
                    {stat.valeur}
                  </p>
                  <p className="text-dark-400 text-xs">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}