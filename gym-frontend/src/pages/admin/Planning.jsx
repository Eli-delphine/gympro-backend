import { useState, useEffect, useCallback } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { planningService } from '../../services/api'
import {
  FiCalendar, FiChevronLeft, FiChevronRight,
  FiPlus, FiUsers, FiClock
} from 'react-icons/fi'

export default function AdminPlanning() {
  const [sessions, setSessions] = useState([])
  const [cours, setCours] = useState([])
  const [chargement, setChargement] = useState(true)
  const [dateDebut, setDateDebut] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - d.getDay() + 1)
    return d
  })

  const chargerDonnees = useCallback(async () => {
    try {
      setChargement(true)
      const debut = dateDebut.toISOString().split('T')[0]
      const fin = new Date(dateDebut)
      fin.setDate(fin.getDate() + 6)
      const finStr = fin.toISOString().split('T')[0]

      const [sessionsRes, coursRes] = await Promise.all([
        planningService.obtenirPlanning({ date_debut: debut, date_fin: finStr }),
        planningService.listerCours()
      ])

      setSessions(sessionsRes.data.sessions)
      setCours(coursRes.data.cours)
    } catch (error) {
      console.error('Erreur chargement planning:', error)
    } finally {
      setChargement(false)
    }
  }, [dateDebut])

  useEffect(() => {
    chargerDonnees()
  }, [chargerDonnees])

  const semainePrecedente = () => {
    const d = new Date(dateDebut)
    d.setDate(d.getDate() - 7)
    setDateDebut(d)
  }

  const semaineSuivante = () => {
    const d = new Date(dateDebut)
    d.setDate(d.getDate() + 7)
    setDateDebut(d)
  }

  const aujourdhui = () => {
    const d = new Date()
    d.setDate(d.getDate() - d.getDay() + 1)
    setDateDebut(d)
  }

  const jours = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(dateDebut)
    d.setDate(d.getDate() + i)
    return d
  })

  const joursNoms = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
  const heures = [7, 8, 9, 10, 11, 12, 17, 18, 19, 20]

  const couleursCours = {
    'Yoga': 'bg-purple-100 border-purple-500 text-purple-700',
    'Cardio': 'bg-red-100 border-red-500 text-red-700',
    'Zumba': 'bg-amber-100 border-amber-500 text-amber-700',
    'Boxe': 'bg-pink-100 border-pink-500 text-pink-700',
    'Musculation': 'bg-blue-100 border-blue-500 text-blue-700',
    'Pilates': 'bg-green-100 border-green-500 text-green-700',
    'Cross-fit': 'bg-orange-100 border-orange-500 text-orange-700',
  }

  const getSessionsPourJourHeure = (jour, heure) => {
    return sessions.filter(session => {
      const dateSession = new Date(session.date_debut)
      return dateSession.toDateString() === jour.toDateString() &&
        dateSession.getHours() === heure
    })
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  }

  const isAujourdhui = (date) => {
    return date.toDateString() === new Date().toDateString()
  }

  return (
    <AdminLayout titre="Planning">
      <div className="flex flex-col gap-6">

        {/* ─── STATS ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { label: 'Sessions cette semaine', valeur: sessions.length, couleur: 'bg-primary-50 text-primary-500', icon: <FiCalendar /> },
            { label: 'Cours disponibles', valeur: cours.length, couleur: 'bg-secondary-50 text-secondary-500', icon: <FiCalendar /> },
            { label: 'Sessions complètes', valeur: sessions.filter(s => s.inscrits >= s.places_disponibles).length, couleur: 'bg-red-50 text-red-500', icon: <FiUsers /> },
            { label: 'Total participants', valeur: sessions.reduce((a, s) => a + (s.inscrits || 0), 0), couleur: 'bg-amber-50 text-amber-500', icon: <FiUsers /> },
          ].map((s, i) => (
            <div key={i} className="card p-4 flex items-center gap-4">
              <div className={`w-10 h-10 ${s.couleur} rounded-xl flex items-center justify-center`}>
                {s.icon}
              </div>
              <div>
                <p className="text-dark-400 text-xs">{s.label}</p>
                <p className="text-dark-800 text-xl font-bold">{s.valeur}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── CALENDRIER ─────────────────────────────── */}
        <div className="card">
          <div className="p-5 border-b border-dark-100 flex flex-col
                          sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={semainePrecedente}
                className="w-9 h-9 border border-dark-100 rounded-lg
                           flex items-center justify-center text-dark-400
                           hover:border-primary-500 hover:text-primary-500 transition-all">
                <FiChevronLeft />
              </button>

              <div className="text-center">
                <p className="text-dark-800 text-base font-bold">
                  {formatDate(jours[0])} — {formatDate(jours[6])}
                </p>
                <p className="text-dark-400 text-xs">
                  {dateDebut.getFullYear()}
                </p>
              </div>

              <button
                onClick={semaineSuivante}
                className="w-9 h-9 border border-dark-100 rounded-lg
                           flex items-center justify-center text-dark-400
                           hover:border-primary-500 hover:text-primary-500 transition-all">
                <FiChevronRight />
              </button>

              <button
                onClick={aujourdhui}
                className="btn-secondary h-9 px-4 text-sm">
                Aujourd'hui
              </button>
            </div>

            <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
              <FiPlus />
              Nouvelle session
            </button>
          </div>

          {chargement ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-500
                              border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="bg-dark-50 border-b border-dark-100">
                    <th className="w-16 px-3 py-3 text-left text-dark-400 text-xs">
                      Heure
                    </th>
                    {jours.map((jour, i) => (
                      <th key={i} className="px-2 py-3 text-center border-l border-dark-100">
                        <p className="text-dark-400 text-xs font-semibold">
                          {joursNoms[i]}
                        </p>
                        <div className={`w-8 h-8 rounded-full flex items-center
                                        justify-center mx-auto mt-1 text-sm font-bold
                          ${isAujourdhui(jour)
                            ? 'bg-primary-500 text-white'
                            : 'text-dark-800'
                          }`}>
                          {jour.getDate()}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heures.map((heure) => (
                    <tr key={heure} className="border-b border-dark-100">
                      <td className="px-3 py-2 text-dark-200 text-xs font-semibold
                                     border-r border-dark-100 align-top">
                        {heure}:00
                      </td>
                      {jours.map((jour, j) => {
                        const sessionsDuCreneau = getSessionsPourJourHeure(jour, heure)
                        return (
                          <td key={j}
                            className="px-1 py-1 border-l border-dark-100
                                       align-top min-h-16 h-16">
                            {sessionsDuCreneau.map((session, k) => {
                              const couleur = couleursCours[session.categorie] ||
                                'bg-primary-100 border-primary-500 text-primary-700'
                              const complet = session.inscrits >= session.places_disponibles
                              return (
                                <div key={k}
                                  className={`${couleur} border-l-4 rounded-lg p-1.5
                                             mb-1 cursor-pointer hover:opacity-80
                                             transition-opacity`}>
                                  <p className="text-xs font-bold truncate">
                                    {session.cours_nom}
                                  </p>
                                  <p className="text-xs opacity-70 truncate">
                                    {session.coach_nom}
                                  </p>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <FiUsers className="text-xs" />
                                    <span className="text-xs">
                                      {session.inscrits}/{session.places_disponibles}
                                    </span>
                                    {complet && (
                                      <span className="text-xs font-bold text-red-600 ml-1">
                                        COMPLET
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="p-4 border-t border-dark-100 flex flex-wrap gap-3">
            {Object.entries(couleursCours).map(([nom, classe]) => (
              <div key={nom} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-full border-2 ${classe.split(' ')[1]}`} />
                <span className="text-dark-400 text-xs">{nom}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ─── LISTE COURS ────────────────────────────── */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-dark-800 text-base font-bold">
              Cours disponibles ({cours.length})
            </h3>
            <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
              <FiPlus />
              Nouveau cours
            </button>
          </div>

          {cours.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-dark-200">
              <FiCalendar className="text-4xl mb-3" />
              <p className="text-base font-medium">Aucun cours disponible</p>
              <p className="text-sm">Créez des cours pour les ajouter au planning</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cours.map((c, i) => (
                <div key={i}
                  className="bg-dark-50 rounded-xl p-4 border border-dark-100">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-dark-800 text-sm font-bold">{c.nom}</h4>
                    <span className="badge-primary text-xs">{c.categorie}</span>
                  </div>
                  <div className="flex items-center gap-3 text-dark-400 text-xs">
                    <span className="flex items-center gap-1">
                      <FiClock /> {c.duree_minutes} min
                    </span>
                    <span className="flex items-center gap-1">
                      <FiUsers /> {c.capacite_max} max
                    </span>
                  </div>
                  <p className="text-dark-400 text-xs mt-1">
                    Coach: {c.coach_prenom} {c.coach_nom}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}