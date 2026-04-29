import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { abonnementsService } from '../../services/api'
import {
  FiCreditCard, FiPlus, FiSearch,
  FiEye, FiEdit, FiCheck, FiX
} from 'react-icons/fi'

export default function AdminAbonnements() {
  const [abonnements, setAbonnements] = useState([])
  const [plans, setPlans] = useState([])
  const [chargement, setChargement] = useState(true)
  const [onglet, setOnglet] = useState('tous')
  const [afficherModalPlan, setAfficherModalPlan] = useState(false)
  const [nouveauPlan, setNouveauPlan] = useState({
    nom: '', description: '', duree_jours: 30,
    prix: '', nombre_cours_max: '', acces_cours: true, acces_salle: true
  })

  useEffect(() => {
    chargerDonnees()
  }, [])

  const chargerDonnees = async () => {
    try {
      setChargement(true)
      const [abosRes, plansRes] = await Promise.all([
        abonnementsService.lister(),
        abonnementsService.listerPlans()
      ])
      setAbonnements(abosRes.data.abonnements)
      setPlans(plansRes.data.plans)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }

  const handleCreerPlan = async (e) => {
    e.preventDefault()
    try {
      await abonnementsService.creerPlan({
        ...nouveauPlan,
        nombre_cours_max: nouveauPlan.nombre_cours_max || null
      })
      setAfficherModalPlan(false)
      chargerDonnees()
    } catch (error) {
      console.error('Erreur création plan:', error)
    }
  }

  const abosFiltres = abonnements.filter(a => {
    if (onglet === 'tous') return true
    if (onglet === 'actifs') return a.statut === 'actif'
    if (onglet === 'expires') return a.statut === 'expire'
    if (onglet === 'annules') return a.statut === 'annule'
    return true
  })

  const badgeStatut = (statut) => {
    switch (statut) {
      case 'actif': return <span className="badge-success">● Actif</span>
      case 'expire': return <span className="badge-danger">● Expiré</span>
      case 'suspendu': return <span className="badge-warning">● Suspendu</span>
      case 'annule': return <span className="text-dark-200 text-xs">● Annulé</span>
      default: return null
    }
  }

  return (
    <AdminLayout titre="Abonnements">
      <div className="flex flex-col gap-6">

        {/* ─── STATS ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Abonnements actifs', valeur: abonnements.filter(a => a.statut === 'actif').length, couleur: 'bg-secondary-50 text-secondary-500' },
            { label: 'Expirés', valeur: abonnements.filter(a => a.statut === 'expire').length, couleur: 'bg-red-50 text-red-500' },
            { label: 'Plans disponibles', valeur: plans.length, couleur: 'bg-primary-50 text-primary-500' },
          ].map((s, i) => (
            <div key={i} className="card p-4 flex items-center gap-4">
              <div className={`w-10 h-10 ${s.couleur} rounded-xl flex items-center justify-center`}>
                <FiCreditCard />
              </div>
              <div>
                <p className="text-dark-400 text-xs">{s.label}</p>
                <p className="text-dark-800 text-xl font-bold">{s.valeur}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── PLANS ──────────────────────────────────── */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-dark-800 text-lg font-bold">
              Plans disponibles
            </h3>
            <button
              onClick={() => setAfficherModalPlan(true)}
              className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
              <FiPlus />
              Nouveau plan
            </button>
          </div>

          {plans.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-dark-200">
              <FiCreditCard className="text-4xl mb-3" />
              <p className="text-sm">Aucun plan disponible</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan, i) => (
                <div key={i} className="bg-dark-50 rounded-xl p-5 border border-dark-100">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-dark-800 text-base font-bold">{plan.nom}</h4>
                    <div className="flex gap-2">
                      <button className="w-7 h-7 bg-white border border-dark-100
                                         rounded-lg flex items-center justify-center
                                         text-dark-400 hover:text-primary-500 transition-all">
                        <FiEdit className="text-xs" />
                      </button>
                    </div>
                  </div>
                  <p className="text-primary-500 text-2xl font-bold mb-1">
                    {parseInt(plan.prix).toLocaleString()} Ar
                  </p>
                  <p className="text-dark-400 text-xs mb-3">
                    {plan.duree_jours} jours
                  </p>
                  <div className="flex flex-col gap-2">
                    {[
                      { label: 'Accès salle', inclus: plan.acces_salle },
                      { label: 'Accès cours', inclus: plan.acces_cours },
                      {
                        label: plan.nombre_cours_max
                          ? `${plan.nombre_cours_max} cours/mois`
                          : 'Cours illimités',
                        inclus: plan.acces_cours
                      },
                    ].map((f, j) => (
                      <div key={j} className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-full flex items-center 
                                        justify-center flex-shrink-0
                          ${f.inclus ? 'bg-secondary-50' : 'bg-dark-100'}`}>
                          {f.inclus
                            ? <FiCheck className="text-secondary-500 text-xs" />
                            : <FiX className="text-dark-200 text-xs" />
                          }
                        </div>
                        <span className={`text-xs ${f.inclus ? 'text-dark-800' : 'text-dark-200'}`}>
                          {f.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ─── ABONNEMENTS TABLE ──────────────────────── */}
        <div className="card">
          <div className="p-5 border-b border-dark-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-dark-800 text-lg font-bold">
                Abonnements récents
              </h3>
              <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
                <FiPlus />
                Nouvel abonnement
              </button>
            </div>

            {/* Onglets */}
            <div className="flex gap-1">
              {[
                { id: 'tous', label: 'Tous' },
                { id: 'actifs', label: 'Actifs' },
                { id: 'expires', label: 'Expirés' },
                { id: 'annules', label: 'Annulés' },
              ].map((o) => (
                <button
                  key={o.id}
                  onClick={() => setOnglet(o.id)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all
                    ${onglet === o.id
                      ? 'bg-primary-50 text-primary-500'
                      : 'text-dark-400 hover:bg-dark-50'
                    }`}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {chargement ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-500
                              border-t-transparent rounded-full animate-spin" />
            </div>
          ) : abosFiltres.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-dark-200">
              <FiCreditCard className="text-4xl mb-3" />
              <p className="text-base font-medium">Aucun abonnement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-dark-50 border-b border-dark-100">
                    {['Membre', 'Plan', 'Début', 'Fin', 'Cours restants', 'Statut', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-dark-400 text-xs font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {abosFiltres.map((abo, i) => (
                    <tr key={i} className="border-b border-dark-100 hover:bg-dark-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary-400
                                          to-primary-600 rounded-full flex items-center
                                          justify-center text-white text-xs font-bold">
                            {abo.membre_nom?.[0]}{abo.membre_prenom?.[0]}
                          </div>
                          <div>
                            <p className="text-dark-800 text-sm font-semibold">
                              {abo.membre_nom} {abo.membre_prenom}
                            </p>
                            <p className="text-dark-400 text-xs">{abo.membre_email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge-primary">{abo.plan_nom}</span>
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {new Date(abo.date_debut).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {new Date(abo.date_fin).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {abo.cours_restants === null ? 'Illimité' : abo.cours_restants}
                      </td>
                      <td className="px-4 py-3">
                        {badgeStatut(abo.statut)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button className="w-8 h-8 bg-dark-50 border border-dark-100
                                             rounded-lg flex items-center justify-center
                                             text-dark-400 hover:text-primary-500 transition-all">
                            <FiEye className="text-sm" />
                          </button>
                          <button className="w-8 h-8 bg-dark-50 border border-dark-100
                                             rounded-lg flex items-center justify-center
                                             text-dark-400 hover:text-primary-500 transition-all">
                            <FiEdit className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ─── MODAL NOUVEAU PLAN ─────────────────────── */}
        {afficherModalPlan && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50
                          flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6">
              <h3 className="text-dark-800 text-xl font-bold mb-6">
                Nouveau plan
              </h3>

              <form onSubmit={handleCreerPlan} className="flex flex-col gap-4">
                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">
                    Nom du plan
                  </label>
                  <input
                    type="text"
                    value={nouveauPlan.nom}
                    onChange={(e) => setNouveauPlan({ ...nouveauPlan, nom: e.target.value })}
                    required
                    className="input-field"
                    placeholder="Mensuel Premium"
                  />
                </div>

                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">
                    Description
                  </label>
                  <textarea
                    value={nouveauPlan.description}
                    onChange={(e) => setNouveauPlan({ ...nouveauPlan, description: e.target.value })}
                    className="input-field h-20 resize-none"
                    placeholder="Description du plan..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-dark-800 text-sm font-semibold mb-1">
                      Prix (Ar)
                    </label>
                    <input
                      type="number"
                      value={nouveauPlan.prix}
                      onChange={(e) => setNouveauPlan({ ...nouveauPlan, prix: e.target.value })}
                      required
                      className="input-field"
                      placeholder="60000"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-800 text-sm font-semibold mb-1">
                      Durée (jours)
                    </label>
                    <input
                      type="number"
                      value={nouveauPlan.duree_jours}
                      onChange={(e) => setNouveauPlan({ ...nouveauPlan, duree_jours: e.target.value })}
                      required
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1">
                    Nombre de cours max (vide = illimité)
                  </label>
                  <input
                    type="number"
                    value={nouveauPlan.nombre_cours_max}
                    onChange={(e) => setNouveauPlan({ ...nouveauPlan, nombre_cours_max: e.target.value })}
                    className="input-field"
                    placeholder="Laisser vide pour illimité"
                  />
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nouveauPlan.acces_salle}
                      onChange={(e) => setNouveauPlan({ ...nouveauPlan, acces_salle: e.target.checked })}
                      className="w-4 h-4 accent-primary-500"
                    />
                    <span className="text-dark-800 text-sm">Accès salle</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nouveauPlan.acces_cours}
                      onChange={(e) => setNouveauPlan({ ...nouveauPlan, acces_cours: e.target.checked })}
                      className="w-4 h-4 accent-primary-500"
                    />
                    <span className="text-dark-800 text-sm">Accès cours</span>
                  </label>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setAfficherModalPlan(false)}
                    className="btn-secondary flex-1 h-11">
                    Annuler
                  </button>
                  <button type="submit" className="btn-primary flex-1 h-11">
                    Créer le plan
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