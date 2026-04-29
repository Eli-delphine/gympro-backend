import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { coachsService } from '../../services/api'
import {
  FiStar, FiUserPlus, FiSearch,
  FiEye, FiEdit, FiToggleLeft, FiToggleRight
} from 'react-icons/fi'

export default function AdminCoachs() {
  const [coachs, setCoachs] = useState([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [afficherModal, setAfficherModal] = useState(false)
  const [nouveauCoach, setNouveauCoach] = useState({
    nom: '', prenom: '', email: '', telephone: '',
    specialites: '', biographie: '', experience_annees: 0, tarif_horaire: 0
  })

  useEffect(() => {
    chargerCoachs()
  }, [])

  const chargerCoachs = async () => {
    try {
      setChargement(true)
      const response = await coachsService.lister()
      setCoachs(response.data.coachs)
    } catch (error) {
      console.error('Erreur chargement coachs:', error)
    } finally {
      setChargement(false)
    }
  }

  const handleCreerCoach = async (e) => {
    e.preventDefault()
    try {
      await coachsService.creer({
        ...nouveauCoach,
        mot_de_passe: 'CoachPass123!'
      })
      setAfficherModal(false)
      chargerCoachs()
      setNouveauCoach({
        nom: '', prenom: '', email: '', telephone: '',
        specialites: '', biographie: '', experience_annees: 0, tarif_horaire: 0
      })
    } catch (error) {
      console.error('Erreur création coach:', error)
    }
  }

  const coachsFiltres = coachs.filter(c =>
    `${c.nom} ${c.prenom} ${c.specialites || ''}`.toLowerCase()
      .includes(recherche.toLowerCase())
  )

  const couleurs = [
    'from-purple-400 to-purple-600',
    'from-blue-400 to-blue-600',
    'from-green-400 to-green-600',
    'from-red-400 to-red-600',
    'from-amber-400 to-amber-600',
    'from-pink-400 to-pink-600',
  ]

  return (
    <AdminLayout titre="Coachs">
      <div className="flex flex-col gap-6">

        {/* ─── STATS ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total coachs', valeur: coachs.length, couleur: 'bg-primary-50 text-primary-500' },
            { label: 'Disponibles', valeur: coachs.filter(c => c.disponible).length, couleur: 'bg-secondary-50 text-secondary-500' },
            { label: 'Indisponibles', valeur: coachs.filter(c => !c.disponible).length, couleur: 'bg-red-50 text-red-500' },
            { label: 'Note moyenne', valeur: coachs.length > 0 ? (coachs.reduce((a, c) => a + parseFloat(c.note_moyenne || 0), 0) / coachs.length).toFixed(1) : '—', couleur: 'bg-amber-50 text-amber-500' },
          ].map((s, i) => (
            <div key={i} className="card p-4 flex items-center gap-4">
              <div className={`w-10 h-10 ${s.couleur} rounded-xl flex items-center justify-center`}>
                <FiStar />
              </div>
              <div>
                <p className="text-dark-400 text-xs">{s.label}</p>
                <p className="text-dark-800 text-xl font-bold">{s.valeur}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── HEADER ACTIONS ─────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center 
                        justify-between gap-4">
          <div>
            <h3 className="text-dark-800 text-lg font-bold">
              {coachsFiltres.length} coachs
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-200" />
              <input
                type="text"
                placeholder="Rechercher un coach..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="pl-9 pr-4 h-9 bg-white border border-dark-100
                           rounded-lg text-sm focus:outline-none
                           focus:border-primary-500 w-56"
              />
            </div>
            <button
              onClick={() => setAfficherModal(true)}
              className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
              <FiUserPlus />
              Nouveau coach
            </button>
          </div>
        </div>

        {/* ─── GRILLE COACHS ──────────────────────────── */}
        {chargement ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary-500
                            border-t-transparent rounded-full animate-spin" />
          </div>
        ) : coachsFiltres.length === 0 ? (
          <div className="card flex flex-col items-center justify-center 
                          py-16 text-dark-200">
            <FiStar className="text-4xl mb-3" />
            <p className="text-base font-medium">Aucun coach trouvé</p>
            <p className="text-sm mb-4">Commencez par ajouter des coachs</p>
            <button
              onClick={() => setAfficherModal(true)}
              className="btn-primary px-6 py-2 text-sm">
              Ajouter un coach
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {coachsFiltres.map((coach, i) => (
              <div key={coach.id} className="card p-6 text-center 
                                             hover:shadow-lg transition-shadow">
                {/* Avatar */}
                <div className={`w-20 h-20 bg-gradient-to-br ${couleurs[i % couleurs.length]}
                                rounded-full flex items-center justify-center
                                text-white text-2xl font-bold mx-auto mb-4`}>
                  {coach.nom[0]}{coach.prenom[0]}
                </div>

                {/* Nom */}
                <h3 className="text-dark-800 text-lg font-bold mb-1">
                  {coach.nom} {coach.prenom}
                </h3>

                {/* Spécialités */}
                {coach.specialites && (
                  <span className="badge-primary text-xs mb-3 inline-block">
                    {coach.specialites}
                  </span>
                )}

                {/* Note */}
                <div className="flex items-center justify-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <FiStar key={s}
                      className={s <= Math.floor(coach.note_moyenne || 0)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-dark-100'
                      }
                    />
                  ))}
                  <span className="text-dark-400 text-sm ml-1">
                    ({parseFloat(coach.note_moyenne || 0).toFixed(1)})
                  </span>
                </div>

                <div className="h-px bg-dark-100 mb-4" />

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { label: 'Expérience', valeur: `${coach.experience_annees} ans` },
                    { label: 'Tarif/h', valeur: `${(coach.tarif_horaire || 0).toLocaleString()} Ar` },
                    { label: 'Statut', valeur: coach.disponible ? '✅' : '❌' },
                  ].map((s, j) => (
                    <div key={j} className="bg-dark-50 rounded-lg p-2">
                      <p className="text-dark-800 text-sm font-bold">{s.valeur}</p>
                      <p className="text-dark-400 text-xs">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Disponibilité */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  {coach.disponible
                    ? <span className="badge-success">● Disponible</span>
                    : <span className="badge-danger">● Indisponible</span>
                  }
                </div>

                <div className="h-px bg-dark-100 mb-4" />

                {/* Actions */}
                <div className="flex gap-2">
                  <button className="btn-secondary flex-1 h-9 text-sm flex 
                                     items-center justify-center gap-1">
                    <FiEye className="text-sm" />
                    Voir profil
                  </button>
                  <button className="btn-primary flex-1 h-9 text-sm flex 
                                     items-center justify-center gap-1">
                    <FiEdit className="text-sm" />
                    Modifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── MODAL NOUVEAU COACH ────────────────────── */}
        {afficherModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 
                          flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-screen 
                            overflow-y-auto p-6">
              <h3 className="text-dark-800 text-xl font-bold mb-6">
                Nouveau coach
              </h3>

              <form onSubmit={handleCreerCoach} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-dark-800 text-sm font-semibold mb-1">Nom</label>
                    <input
                      type="text"
                      value={nouveauCoach.nom}
                      onChange={(e) => setNouveauCoach({ ...nouveauCoach, nom: e.target.value })}
                      required
                      className="input-field"
                      placeholder="Rakoto"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-800 text-sm font-semibold mb-1">Prénom</label>
                    <input
                      type="text"
                      value={nouveauCoach.prenom}
                      onChange={(e) => setNouveauCoach({ ...nouveauCoach, prenom: e.target.value })}
                      required
                      className="input-field"
                      placeholder="Jean"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={nouveauCoach.email}
                    onChange={(e) => setNouveauCoach({ ...nouveauCoach, email: e.target.value })}
                    required
                    className="input-field"
                    placeholder="coach@gympro.com"
                  />
                </div>

                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">Téléphone</label>
                  <input
                    type="tel"
                    value={nouveauCoach.telephone}
                    onChange={(e) => setNouveauCoach({ ...nouveauCoach, telephone: e.target.value })}
                    className="input-field"
                    placeholder="+261 34 00 000 00"
                  />
                </div>

                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">Spécialités</label>
                  <input
                    type="text"
                    value={nouveauCoach.specialites}
                    onChange={(e) => setNouveauCoach({ ...nouveauCoach, specialites: e.target.value })}
                    className="input-field"
                    placeholder="Yoga, Pilates..."
                  />
                </div>

                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">Biographie</label>
                  <textarea
                    value={nouveauCoach.biographie}
                    onChange={(e) => setNouveauCoach({ ...nouveauCoach, biographie: e.target.value })}
                    className="input-field h-20 resize-none"
                    placeholder="Biographie du coach..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-dark-800 text-sm font-semibold mb-1">
                      Expérience (ans)
                    </label>
                    <input
                      type="number"
                      value={nouveauCoach.experience_annees}
                      onChange={(e) => setNouveauCoach({ ...nouveauCoach, experience_annees: e.target.value })}
                      className="input-field"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-800 text-sm font-semibold mb-1">
                      Tarif/heure (Ar)
                    </label>
                    <input
                      type="number"
                      value={nouveauCoach.tarif_horaire}
                      onChange={(e) => setNouveauCoach({ ...nouveauCoach, tarif_horaire: e.target.value })}
                      className="input-field"
                      min="0"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setAfficherModal(false)}
                    className="btn-secondary flex-1 h-11">
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1 h-11">
                    Créer le coach
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}