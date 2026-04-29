import { useState, useEffect } from 'react'
import MemberLayout from '../../components/member/MemberLayout'
import { planningService } from '../../services/api'
import {
  FiCalendar, FiClock, FiMapPin,
  FiUser, FiBookmark, FiX, FiCheck
} from 'react-icons/fi'

export default function MemberReservations() {
  const [reservations, setReservations] = useState([])
  const [chargement, setChargement] = useState(true)
  const [onglet, setOnglet] = useState('avenir')

  useEffect(() => {
    chargerReservations()
  }, [])

  const chargerReservations = async () => {
    try {
      setChargement(true)
      const response = await planningService.mesReservations()
      setReservations(response.data.reservations || [])
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }

  const handleAnnuler = async (sessionId) => {
    if (!window.confirm('Annuler cette réservation ?')) return
    try {
      await planningService.annulerReservation(sessionId)
      chargerReservations()
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur annulation')
    }
  }

  const maintenant = new Date()

  const reservationsAVenir = reservations.filter(r =>
    r.statut === 'confirmee' && new Date(r.date_debut) > maintenant
  )

  const reservationsPassees = reservations.filter(r =>
    new Date(r.date_debut) <= maintenant ||
    r.statut === 'presente' || r.statut === 'absente'
  )

  const reservationsAnnulees = reservations.filter(r =>
    r.statut === 'annulee'
  )

  const listeAttente = reservations.filter(r =>
    r.statut === 'liste_attente'
  )

  const badgeStatut = (statut) => {
    switch (statut) {
      case 'confirmee': return <span className="badge-success">✓ Confirmée</span>
      case 'presente': return <span className="badge-success">✓ Présent</span>
      case 'absente': return <span className="badge-danger">✗ Absent</span>
      case 'annulee': return <span className="badge-danger">Annulée</span>
      case 'liste_attente': return <span className="badge-warning">⏳ Liste d'attente</span>
      default: return null
    }
  }

  const onglets = [
    { id: 'avenir', label: `À venir (${reservationsAVenir.length})` },
    { id: 'passees', label: `Passées (${reservationsPassees.length})` },
    { id: 'annulees', label: `Annulées (${reservationsAnnulees.length})` },
    { id: 'attente', label: `Liste d'attente (${listeAttente.length})` },
  ]

  const getReservationsOnglet = () => {
    switch (onglet) {
      case 'avenir': return reservationsAVenir
      case 'passees': return reservationsPassees
      case 'annulees': return reservationsAnnulees
      case 'attente': return listeAttente
      default: return []
    }
  }

  if (chargement) {
    return (
      <MemberLayout titre="Mes Réservations">
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-primary-500
                          border-t-transparent rounded-full animate-spin" />
        </div>
      </MemberLayout>
    )
  }

  return (
    <MemberLayout titre="Mes Réservations">
      <div className="flex flex-col gap-6">

        {/* ─── STATS ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Réservations ce mois',
              valeur: reservations.filter(r =>
                new Date(r.date_reservation).getMonth() === maintenant.getMonth()
              ).length,
              couleur: 'bg-primary-50 text-primary-500',
              icon: <FiCalendar />
            },
            {
              label: 'Présences confirmées',
              valeur: reservations.filter(r => r.statut === 'presente').length,
              couleur: 'bg-secondary-50 text-secondary-500',
              icon: <FiCheck />
            },
            {
              label: 'Absences',
              valeur: reservations.filter(r => r.statut === 'absente').length,
              couleur: 'bg-red-50 text-red-500',
              icon: <FiX />
            },
          ].map((s, i) => (
            <div key={i} className="card p-4 flex items-center gap-4">
              <div className={`w-10 h-10 ${s.couleur} rounded-xl
                              flex items-center justify-center`}>
                {s.icon}
              </div>
              <div>
                <p className="text-dark-400 text-xs">{s.label}</p>
                <p className="text-dark-800 text-xl font-bold">{s.valeur}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── ONGLETS + LISTE ────────────────────────── */}
        <div className="card">
          {/* Onglets */}
          <div className="flex gap-1 p-4 border-b border-dark-100 overflow-x-auto">
            {onglets.map((o) => (
              <button
                key={o.id}
                onClick={() => setOnglet(o.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg 
                            transition-all whitespace-nowrap
                  ${onglet === o.id
                    ? 'bg-primary-50 text-primary-500'
                    : 'text-dark-400 hover:bg-dark-50'
                  }`}>
                {o.label}
              </button>
            ))}
          </div>

          {/* Liste */}
          <div className="p-4">
            {getReservationsOnglet().length === 0 ? (
              <div className="flex flex-col items-center justify-center
                              py-12 text-dark-200">
                <FiBookmark className="text-4xl mb-3" />
                <p className="text-base font-medium">Aucune réservation</p>
                <p className="text-sm">
                  {onglet === 'avenir' && 'Réservez un cours depuis le planning'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {getReservationsOnglet().map((r, i) => (
                  <div key={i}
                    className={`rounded-xl p-5 border flex flex-col sm:flex-row
                                sm:items-center gap-4
                      ${r.statut === 'confirmee'
                        ? 'border-primary-200 bg-primary-50'
                        : r.statut === 'presente'
                          ? 'border-secondary-100 bg-secondary-50'
                          : r.statut === 'absente'
                            ? 'border-red-100 bg-red-50'
                            : r.statut === 'liste_attente'
                              ? 'border-amber-200 bg-amber-50'
                              : 'border-dark-100 bg-dark-50'
                      }`}>

                    {/* Date badge */}
                    <div className="w-16 h-16 bg-white rounded-xl flex flex-col
                                    items-center justify-center flex-shrink-0
                                    border border-dark-100 shadow-sm">
                      <p className="text-dark-400 text-xs font-semibold">
                        {new Date(r.date_debut).toLocaleDateString('fr-FR', {
                          weekday: 'short'
                        }).toUpperCase()}
                      </p>
                      <p className="text-dark-800 text-2xl font-bold leading-none">
                        {new Date(r.date_debut).getDate()}
                      </p>
                      <p className="text-primary-500 text-xs font-semibold">
                        {new Date(r.date_debut).toLocaleDateString('fr-FR', {
                          month: 'short'
                        }).toUpperCase()}
                      </p>
                    </div>

                    {/* Info cours */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-dark-800 text-base font-bold">
                          {r.cours_nom}
                        </h3>
                        <span className="badge-primary text-xs">
                          {r.categorie}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          {
                            icon: <FiClock className="text-xs" />,
                            label: 'Heure',
                            value: new Date(r.date_debut).toLocaleTimeString('fr-FR', {
                              hour: '2-digit', minute: '2-digit'
                            })
                          },
                          {
                            icon: <FiUser className="text-xs" />,
                            label: 'Coach',
                            value: `${r.coach_prenom} ${r.coach_nom}`
                          },
                          {
                            icon: <FiMapPin className="text-xs" />,
                            label: 'Salle',
                            value: r.salle || '—'
                          },
                          {
                            icon: <FiCalendar className="text-xs" />,
                            label: 'Réservé le',
                            value: new Date(r.date_reservation).toLocaleDateString('fr-FR')
                          },
                        ].map((item, j) => (
                          <div key={j} className="bg-white bg-opacity-60
                                                   rounded-lg p-2">
                            <div className="flex items-center gap-1 text-dark-400 mb-0.5">
                              {item.icon}
                              <span className="text-xs">{item.label}</span>
                            </div>
                            <p className="text-dark-800 text-xs font-semibold truncate">
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      {badgeStatut(r.statut)}

                      {r.statut === 'confirmee' &&
                        new Date(r.date_debut) > maintenant && (
                          <button
                            onClick={() => handleAnnuler(r.session_id)}
                            className="flex items-center gap-1 text-red-500
                                       text-xs hover:underline">
                            <FiX className="text-xs" />
                            Annuler
                          </button>
                        )}

                      {r.statut === 'liste_attente' && (
                        <p className="text-amber-600 text-xs">
                          En attente d'une place
                        </p>
                      )}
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