import { useState, useEffect } from 'react'
import MemberLayout from '../../components/member/MemberLayout'
import { abonnementsService } from '../../services/api'
import {
  FiCreditCard, FiCheck, FiX,
  FiRefreshCw, FiClock, FiCalendar
} from 'react-icons/fi'

export default function MemberAbonnement() {
  const [abonnement, setAbonnement] = useState(null)
  const [plans, setPlans] = useState([])
  const [paiements, setPaiements] = useState([])
  const [chargement, setChargement] = useState(true)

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
      const abosActifs = abosRes.data.abonnements?.filter(
        a => a.statut === 'actif'
      )
      setAbonnement(abosActifs?.[0] || null)
      setPlans(plansRes.data.plans || [])
      setPaiements([])
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }

  const joursRestants = abonnement
    ? Math.max(0, Math.ceil(
      (new Date(abonnement.date_fin) - new Date()) / (1000 * 60 * 60 * 24)
    ))
    : 0

  const joursUtilises = abonnement
    ? Math.max(0, Math.ceil(
      (new Date() - new Date(abonnement.date_debut)) / (1000 * 60 * 60 * 24)
    ))
    : 0

  if (chargement) {
    return (
      <MemberLayout titre="Mon Abonnement">
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-primary-500
                          border-t-transparent rounded-full animate-spin" />
        </div>
      </MemberLayout>
    )
  }

  return (
    <MemberLayout titre="Mon Abonnement">
      <div className="flex flex-col gap-6">

        {/* ─── ABONNEMENT ACTUEL ───────────────────────── */}
        {abonnement ? (
          <div className="card p-6 border-t-4 border-primary-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-dark-800 text-lg font-bold">
                Abonnement actuel
              </h3>
              <span className="badge-success">● Actif</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Info plan */}
              <div>
                <p className="text-dark-800 text-3xl font-bold mb-1">
                  {abonnement.plan_nom}
                </p>
                <p className="text-primary-500 text-xl font-bold mb-4">
                  {parseInt(abonnement.prix || 0).toLocaleString()} Ar
                  <span className="text-dark-400 text-sm font-normal">/mois</span>
                </p>
                <div className="flex flex-col gap-2">
                  {[
                    { label: 'Début', value: new Date(abonnement.date_debut).toLocaleDateString('fr-FR'), icon: <FiCalendar /> },
                    { label: 'Fin', value: new Date(abonnement.date_fin).toLocaleDateString('fr-FR'), icon: <FiCalendar /> },
                    { label: 'Cours restants', value: abonnement.cours_restants === null ? 'Illimités' : abonnement.cours_restants, icon: <FiClock /> },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-dark-400 text-sm">{item.icon}</span>
                      <span className="text-dark-400 text-sm">{item.label}:</span>
                      <span className="text-dark-800 text-sm font-semibold">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress */}
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-28 h-28 mb-3">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40"
                      fill="none" stroke="#E2E8F0" strokeWidth="8" />
                    <circle cx="50" cy="50" r="40"
                      fill="none" stroke="#2563EB" strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 40}`}
                      strokeDashoffset={`${2 * Math.PI * 40 * (1 - joursRestants / (abonnement.duree_jours || 30))}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-dark-800 text-2xl font-bold">{joursRestants}</p>
                    <p className="text-dark-400 text-xs">jours</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-dark-100 rounded-full mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500
                               to-secondary-500 rounded-full"
                    style={{
                      width: `${Math.min(
                        (joursUtilises / (abonnement.duree_jours || 30)) * 100, 100
                      )}%`
                    }}
                  />
                </div>
                <p className="text-dark-400 text-xs">
                  {joursUtilises} jours utilisés sur {abonnement.duree_jours}
                </p>
              </div>

              {/* Features + boutons */}
              <div>
                <p className="text-dark-800 text-sm font-semibold mb-3">
                  Inclus dans ce plan
                </p>
                <div className="flex flex-col gap-2 mb-4">
                  {[
                    { label: 'Accès salle illimité', inclus: true },
                    { label: 'Cours illimités', inclus: abonnement.cours_restants === null },
                    { label: 'Réservation en ligne', inclus: true },
                    { label: 'Accès vestiaires', inclus: true },
                  ].map((f, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center
                                      justify-center flex-shrink-0
                        ${f.inclus ? 'bg-secondary-50' : 'bg-dark-100'}`}>
                        {f.inclus
                          ? <FiCheck className="text-secondary-500 text-xs" />
                          : <FiX className="text-dark-200 text-xs" />
                        }
                      </div>
                      <span className={`text-sm
                        ${f.inclus ? 'text-dark-800' : 'text-dark-200'}`}>
                        {f.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <button className="btn-primary h-10 flex items-center
                                     justify-center gap-2 text-sm">
                    <FiRefreshCw className="text-sm" />
                    Renouveler maintenant
                  </button>
                  <button className="btn-secondary h-10 text-sm">
                    Changer de plan
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="card p-8 flex flex-col items-center justify-center text-center">
            <FiCreditCard className="text-5xl text-dark-200 mb-4" />
            <h3 className="text-dark-800 text-xl font-bold mb-2">
              Aucun abonnement actif
            </h3>
            <p className="text-dark-400 text-sm mb-6">
              Choisissez un plan pour accéder à nos cours
            </p>
          </div>
        )}

        {/* ─── CHANGER DE PLAN ────────────────────────── */}
        <div className="card p-5">
          <h3 className="text-dark-800 text-lg font-bold mb-4">
            Nos plans disponibles
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan, i) => {
              const estActuel = abonnement?.plan_id === plan.id
              return (
                <div key={i}
                  className={`rounded-xl p-5 border-2 transition-all
                    ${estActuel
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-dark-100 bg-white hover:border-primary-200'
                    }`}>
                  {estActuel && (
                    <span className="badge-primary text-xs mb-3 inline-block">
                      Plan actuel
                    </span>
                  )}
                  <p className={`text-sm font-bold mb-1
                    ${estActuel ? 'text-primary-500' : 'text-dark-400'}`}>
                    {plan.nom.toUpperCase()}
                  </p>
                  <p className="text-dark-800 text-2xl font-bold mb-1">
                    {parseInt(plan.prix).toLocaleString()} Ar
                  </p>
                  <p className="text-dark-400 text-xs mb-4">
                    {plan.duree_jours} jours
                  </p>

                  <div className="flex flex-col gap-2 mb-4">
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
                        <span className={`text-xs
                          ${f.inclus ? 'text-dark-800' : 'text-dark-200'}`}>
                          {f.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    disabled={estActuel}
                    className={`w-full h-9 rounded-lg text-sm font-semibold
                      ${estActuel
                        ? 'bg-primary-500 text-white cursor-default'
                        : 'border border-primary-500 text-primary-500 hover:bg-primary-50'
                      }`}>
                    {estActuel ? 'Plan actuel' : 'Sélectionner'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* ─── HISTORIQUE PAIEMENTS ───────────────────── */}
        {paiements.length > 0 && (
          <div className="card p-5">
            <h3 className="text-dark-800 text-lg font-bold mb-4">
              Paiements récents
            </h3>
            <div className="flex flex-col gap-0 divide-y divide-dark-100">
              {paiements.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-dark-50 rounded-xl
                                    flex items-center justify-center">
                      <FiCreditCard className="text-dark-400" />
                    </div>
                    <div>
                      <p className="text-dark-800 text-sm font-semibold">
                        {p.plan_nom}
                      </p>
                      <p className="text-dark-400 text-xs">
                        {p.methode_paiement} ·{' '}
                        {new Date(p.date_paiement).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-dark-800 text-sm font-bold">
                      {parseInt(p.montant).toLocaleString()} Ar
                    </p>
                    <span className="badge-success">Payé</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MemberLayout>
  )
}