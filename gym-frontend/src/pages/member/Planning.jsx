import { useState, useEffect, useCallback } from 'react'
import MemberLayout from '../../components/member/MemberLayout'
import { planningService } from '../../services/api'
import {
  FiCalendar, FiClock, FiMapPin, FiUser,
  FiChevronLeft, FiChevronRight, FiUsers
} from 'react-icons/fi'

export default function MemberPlanning() {
  const [cours, setCours] = useState([])
  const [sessions, setSessions] = useState([])
  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(true)
  const [onglet, setOnglet] = useState('cours')
  const [categorieActive, setCategorieActive] = useState('Tous')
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

      const [coursRes, sessionsRes] = await Promise.all([
        planningService.listerCours(),
        planningService.obtenirPlanning({ date_debut: debut, date_fin: finStr })
      ])

      setCours(coursRes.data.cours || [])
      setCategories(coursRes.data.categories || [])
      setSessions(sessionsRes.data.sessions || [])
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }, [dateDebut])

  useEffect(() => {
    chargerDonnees()
  }, [chargerDonnees])

  const handleReserver = async (sessionId) => {
    try {
      await planningService.reserver(sessionId)
      chargerDonnees()
      alert('Réservation confirmée !')
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la réservation')
    }
  }

  const coursFiltres = categorieActive === 'Tous'
    ? cours
    : cours.filter(c => c.categorie === categorieActive)

  const jours = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(dateDebut)
    d.setDate(d.getDate() + i)
    return d
  })

  const joursNoms = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

  const couleursCours = {
    'Yoga': 'bg-purple-100 border-purple-500 text-purple-700',
    'Cardio': 'bg-red-100 border-red-500 text-red-700',
    'Zumba': 'bg-amber-100 border-amber-500 text-amber-700',
    'Boxe': 'bg-pink-100 border-pink-500 text-pink-700',
    'Musculation': 'bg-blue-100 border-blue-500 text-blue-700',
    'Pilates': 'bg-green-100 border-green-500 text-green-700',
  }

  const formatDate = (date) =>
    date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

  const isAujourdhui = (date) =>
    date.toDateString() === new Date().toDateString()

  const getSessionsPourJour = (jour) =>
    sessions.filter(s =>
      new Date(s.date_debut).toDateString() === jour.toDateString()
    )

  return (
    <MemberLayout titre="Cours & Planning">
      <div className="flex flex-col gap-6">

        {/* ─── ONGLETS ────────────────────────────────── */}
        <div className="flex gap-2">
          {[
            { id: 'cours', label: '🏋️ Tous les cours' },
            { id: 'planning', label: '📅 Planning de la semaine' },
          ].map((o) => (
            <button
              key={o.id}
              onClick={() => setOnglet(o.id)}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all
                ${onglet === o.id
                  ? 'bg-primary-500 text-white shadow-blue'
                  : 'bg-white border border-dark-100 text-dark-400 hover:border-primary-500'
                }`}>
              {o.label}
            </button>
          ))}
        </div>

        {/* ─── ONGLET COURS ───────────────────────────── */}
        {onglet === 'cours' && (
          <>
            {/* Filtres catégories */}
            <div className="flex flex-wrap gap-2">
              {['Tous', ...categories.map(c => c.nom)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategorieActive(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all
                    ${categorieActive === cat
                      ? 'bg-primary-500 text-white'
                      : 'bg-white border border-dark-100 text-dark-400 hover:border-primary-500'
                    }`}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Grille cours */}
            {chargement ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-4 border-primary-500
                                border-t-transparent rounded-full animate-spin" />
              </div>
            ) : coursFiltres.length === 0 ? (
              <div className="card flex flex-col items-center justify-center
                              py-16 text-dark-200">
                <FiCalendar className="text-4xl mb-3" />
                <p className="text-base font-medium">Aucun cours disponible</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {coursFiltres.map((c, i) => (
                  <div key={i} className="card overflow-hidden
                                          hover:shadow-lg transition-shadow">
                    {/* Image */}
                    <div className="h-40 bg-gradient-to-br from-dark-800
                                    to-dark-900 relative">
                      <span className={`absolute top-3 left-3 text-white
                                       text-xs font-bold px-3 py-1 rounded-full
                                       ${couleursCours[c.categorie]?.split(' ')[0] || 'bg-primary-500'}`}>
                        {c.categorie}
                      </span>
                      <span className="absolute top-3 right-3 bg-white
                                       text-dark-800 text-xs px-2 py-1 rounded-lg">
                        {c.niveau}
                      </span>
                      <span className="absolute bottom-3 right-3 bg-black
                                       bg-opacity-50 text-white text-xs
                                       px-2 py-1 rounded-lg">
                        {c.duree_minutes} min
                      </span>
                    </div>

                    {/* Body */}
                    <div className="p-4">
                      <h3 className="text-dark-800 text-base font-bold mb-2">
                        {c.nom}
                      </h3>

                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 bg-primary-50 rounded-full
                                        flex items-center justify-center
                                        text-primary-500 text-xs font-bold">
                          {c.coach_prenom?.[0]}
                        </div>
                        <span className="text-dark-400 text-sm">
                          {c.coach_prenom} {c.coach_nom}
                        </span>
                      </div>

                      <div className="h-px bg-dark-100 mb-3" />

                      <div className="flex items-center gap-3
                                      text-dark-400 text-xs mb-3">
                        <span className="flex items-center gap-1">
                          <FiClock /> {c.duree_minutes} min
                        </span>
                        <span className="flex items-center gap-1">
                          <FiUsers /> {c.capacite_max} places
                        </span>
                      </div>

                      <button
                        onClick={() => setOnglet('planning')}
                        className="btn-primary w-full h-9 text-sm">
                        Voir les sessions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ─── ONGLET PLANNING ────────────────────────── */}
        {onglet === 'planning' && (
          <div className="card">
            {/* Navigation semaine */}
            <div className="p-4 border-b border-dark-100 flex items-center
                            justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const d = new Date(dateDebut)
                    d.setDate(d.getDate() - 7)
                    setDateDebut(d)
                  }}
                  className="w-9 h-9 border border-dark-100 rounded-lg
                             flex items-center justify-center text-dark-400
                             hover:border-primary-500 hover:text-primary-500">
                  <FiChevronLeft />
                </button>

                <p className="text-dark-800 text-base font-bold">
                  {formatDate(jours[0])} — {formatDate(jours[6])}
                </p>

                <button
                  onClick={() => {
                    const d = new Date(dateDebut)
                    d.setDate(d.getDate() + 7)
                    setDateDebut(d)
                  }}
                  className="w-9 h-9 border border-dark-100 rounded-lg
                             flex items-center justify-center text-dark-400
                             hover:border-primary-500 hover:text-primary-500">
                  <FiChevronRight />
                </button>

                <button
                  onClick={() => {
                    const d = new Date()
                    d.setDate(d.getDate() - d.getDay() + 1)
                    setDateDebut(d)
                  }}
                  className="btn-secondary h-9 px-4 text-sm">
                  Aujourd'hui
                </button>
              </div>
            </div>

            {/* Jours */}
            {chargement ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-4 border-primary-500
                                border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-7 divide-x divide-dark-100">
                {jours.map((jour, i) => {
                  const sessionsDuJour = getSessionsPourJour(jour)
                  return (
                    <div key={i} className="min-h-40">
                      {/* Header jour */}
                      <div className={`p-2 text-center border-b border-dark-100
                        ${isAujourdhui(jour) ? 'bg-primary-50' : 'bg-dark-50'}`}>
                        <p className="text-dark-400 text-xs font-semibold">
                          {joursNoms[i]}
                        </p>
                        <div className={`w-7 h-7 rounded-full flex items-center
                                        justify-center mx-auto mt-1 text-sm font-bold
                          ${isAujourdhui(jour)
                            ? 'bg-primary-500 text-white'
                            : 'text-dark-800'
                          }`}>
                          {jour.getDate()}
                        </div>
                      </div>

                      {/* Sessions */}
                      <div className="p-1 flex flex-col gap-1">
                        {sessionsDuJour.length === 0 ? (
                          <p className="text-dark-200 text-xs text-center py-4">
                            —
                          </p>
                        ) : (
                          sessionsDuJour.map((session, j) => {
                            const couleur = couleursCours[session.categorie] ||
                              'bg-primary-100 border-primary-500 text-primary-700'
                            const complet = session.inscrits >= session.places_disponibles

                            return (
                              <div key={j}
                                className={`${couleur} border-l-4 rounded-lg
                                           p-1.5 cursor-pointer`}>
                                <p className="text-xs font-bold truncate">
                                  {session.cours_nom}
                                </p>
                                <p className="text-xs opacity-70">
                                  {new Date(session.date_debut)
                                    .toLocaleTimeString('fr-FR', {
                                      hour: '2-digit', minute: '2-digit'
                                    })}
                                </p>
                                <p className="text-xs opacity-70 truncate">
                                  {session.coach_prenom}
                                </p>
                                <div className="flex items-center justify-between mt-1">
                                  <span className="text-xs">
                                    {session.inscrits}/{session.places_disponibles}
                                  </span>
                                  {!complet && (
                                    <button
                                      onClick={() => handleReserver(session.id)}
                                      className="bg-white bg-opacity-70 text-xs
                                                 font-bold px-1.5 py-0.5 rounded
                                                 hover:bg-opacity-100 transition-all">
                                      +
                                    </button>
                                  )}
                                </div>
                                {complet && (
                                  <p className="text-xs font-bold text-red-600">
                                    COMPLET
                                  </p>
                                )}
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </MemberLayout>
  )
}