import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { abonnementsService } from '../../services/api'
import {
  FiMail, FiLock, FiEye, FiEyeOff,
  FiActivity, FiUser, FiPhone, FiCheck
} from 'react-icons/fi'

export default function Register() {
  const [etape, setEtape] = useState(1)
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [afficherConfirm, setAfficherConfirm] = useState(false)
  const [plans, setPlans] = useState([])
  const [planSelectionne, setPlanSelectionne] = useState(null)

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    date_naissance: '',
    sexe: '',
    mot_de_passe: '',
    confirmer_mot_de_passe: '',
    accepter_conditions: false,
    recevoir_offres: false,
  })

  const { inscription } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const chargerPlans = async () => {
      try {
        const response = await abonnementsService.listerPlans()
        setPlans(response.data.plans || [])
      } catch (error) {
        console.error('Erreur chargement plans:', error)
      }
    }
    chargerPlans()
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const forceMdp = () => {
    const mdp = formData.mot_de_passe
    if (mdp.length === 0) return { force: 0, label: '', color: '' }
    if (mdp.length < 6) return { force: 1, label: 'Faible', color: 'bg-red-500' }
    if (mdp.length < 8) return { force: 2, label: 'Moyenne', color: 'bg-amber-500' }
    if (/[A-Z]/.test(mdp) && /[0-9]/.test(mdp)) return { force: 4, label: 'Forte', color: 'bg-secondary-500' }
    return { force: 3, label: 'Bonne', color: 'bg-primary-500' }
  }

  // Étape 1 → 2
  const handleEtape1 = (e) => {
    e.preventDefault()
    setErreur('')

    if (formData.mot_de_passe !== formData.confirmer_mot_de_passe) {
      setErreur('Les mots de passe ne correspondent pas')
      return
    }
    if (!formData.accepter_conditions) {
      setErreur('Veuillez accepter les conditions d\'utilisation')
      return
    }
    setEtape(2)
  }

  // Étape 2 → 3
  const handleEtape2 = () => {
    setEtape(3)
  }

  // Étape 3 → Inscription finale
  const handleSubmit = async () => {
    setErreur('')
    setChargement(true)

    const result = await inscription({
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      mot_de_passe: formData.mot_de_passe,
      telephone: formData.telephone,
      date_naissance: formData.date_naissance,
      sexe: formData.sexe,
    })

    if (result.succes) {
      navigate('/membre/dashboard')
    } else {
      setErreur(result.message)
      setEtape(1)
    }

    setChargement(false)
  }

  const { force, label, color } = forceMdp()

  const etapes = [
    { num: 1, titre: 'Informations personnelles' },
    { num: 2, titre: 'Choisir un abonnement' },
    { num: 3, titre: 'Confirmation' },
  ]

  return (
    <div className="min-h-screen flex">

      {/* ─── COLONNE GAUCHE ─────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-dark-900
                      to-dark-800 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, #ffffff 0px, #ffffff 1px,
              transparent 1px, transparent 20px
            )`
          }}
        />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
            <FiActivity className="text-white text-xl" />
          </div>
          <span className="text-white text-2xl font-bold">GymPro</span>
        </div>

        {/* Centre */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary-500 bg-opacity-20
                          border border-primary-500 border-opacity-40
                          rounded-full px-4 py-2 mb-6">
            <span className="text-primary-500 text-sm font-semibold">
              Nouvelle inscription
            </span>
          </div>

          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Rejoignez
            <br />
            <span className="text-primary-500">la famille GymPro !</span>
          </h1>

          <p className="text-gray-400 text-lg leading-relaxed mb-10">
            Créez votre compte en 3 étapes simples
            et commencez votre transformation.
          </p>

          {/* Indicateur étapes */}
          <div className="flex flex-col gap-4">
            {etapes.map((s) => (
              <div key={s.num} className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center
                                justify-center font-bold text-sm flex-shrink-0
                                transition-all
                  ${etape > s.num
                    ? 'bg-secondary-500 text-white'
                    : etape === s.num
                      ? 'bg-primary-500 text-white'
                      : 'bg-white bg-opacity-10 text-gray-400'
                  }`}>
                  {etape > s.num ? <FiCheck /> : s.num}
                </div>
                <div>
                  <p className={`text-sm font-semibold transition-all
                    ${etape >= s.num ? 'text-white' : 'text-gray-400'}`}>
                    {s.titre}
                  </p>
                  {etape === s.num && (
                    <p className="text-primary-400 text-xs">En cours...</p>
                  )}
                  {etape > s.num && (
                    <p className="text-secondary-400 text-xs">✓ Complété</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 relative z-10">
          {[
            { value: '500+', label: 'Membres actifs' },
            { value: '30+', label: 'Cours' },
            { value: '15+', label: 'Coachs' },
          ].map((s, i) => (
            <div key={i} className="bg-white bg-opacity-10 rounded-xl px-4 py-3 text-center">
              <p className="text-white text-xl font-bold">{s.value}</p>
              <p className="text-gray-400 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ─── COLONNE DROITE ─────────────────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center
                      p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md py-8">

          {/* Logo mobile */}
          <div className="flex items-center justify-center gap-2 mb-6 lg:hidden">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <FiActivity className="text-white" />
            </div>
            <span className="text-dark-800 text-xl font-bold">GymPro</span>
          </div>

          {/* Barre progression */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-dark-400 text-xs">
                Étape {etape} sur 3
              </span>
              <span className="text-primary-500 text-xs font-semibold">
                {Math.round((etape / 3) * 100)}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-dark-100 rounded-full">
              <div
                className="h-full bg-gradient-to-r from-primary-500
                           to-secondary-500 rounded-full transition-all duration-500"
                style={{ width: `${(etape / 3) * 100}%` }}
              />
            </div>
            <p className="text-dark-800 text-sm font-semibold mt-2">
              {etapes[etape - 1].titre}
            </p>
          </div>

          {/* Erreur */}
          {erreur && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-5">
              <p className="text-red-500 text-sm font-medium">❌ {erreur}</p>
            </div>
          )}

          {/* ═══ ÉTAPE 1 — Informations personnelles ═══ */}
          {etape === 1 && (
            <form onSubmit={handleEtape1} className="flex flex-col gap-4">
              <div className="mb-2">
                <h2 className="text-dark-800 text-2xl font-bold mb-1">
                  Créer un compte
                </h2>
                <p className="text-dark-400 text-sm">
                  Renseignez vos informations personnelles
                </p>
              </div>

              {/* Nom + Prénom */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                    Nom
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-200" />
                    <input type="text" name="nom" value={formData.nom}
                      onChange={handleChange} placeholder="Rakoto" required
                      className="input-field pl-9 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                    Prénom
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-200" />
                    <input type="text" name="prenom" value={formData.prenom}
                      onChange={handleChange} placeholder="Jean" required
                      className="input-field pl-9 text-sm" />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                  Adresse email
                </label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-200" />
                  <input type="email" name="email" value={formData.email}
                    onChange={handleChange} placeholder="jean@gmail.com" required
                    className="input-field pl-12" />
                </div>
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                  Téléphone
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-200" />
                  <input type="tel" name="telephone" value={formData.telephone}
                    onChange={handleChange} placeholder="+261 34 00 000 00"
                    className="input-field pl-12" />
                </div>
              </div>

              {/* Date naissance + Sexe */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                    Date de naissance
                  </label>
                  <input type="date" name="date_naissance"
                    value={formData.date_naissance} onChange={handleChange}
                    className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                    Sexe
                  </label>
                  <select name="sexe" value={formData.sexe}
                    onChange={handleChange} className="input-field text-sm">
                    <option value="">Sélectionner</option>
                    <option value="homme">Homme</option>
                    <option value="femme">Femme</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>

              {/* Mot de passe */}
              <div>
                <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                  Mot de passe
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-200" />
                  <input type={afficherMdp ? 'text' : 'password'}
                    name="mot_de_passe" value={formData.mot_de_passe}
                    onChange={handleChange} placeholder="••••••••" required
                    className="input-field pl-12 pr-12" />
                  <button type="button"
                    onClick={() => setAfficherMdp(!afficherMdp)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-200">
                    {afficherMdp ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {formData.mot_de_passe && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n}
                          className={`h-1.5 flex-1 rounded-full transition-all
                            ${n <= force ? color : 'bg-dark-100'}`} />
                      ))}
                    </div>
                    <p className="text-xs text-dark-400 mt-1">
                      Force: <span className="font-semibold">{label}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Confirmer mot de passe */}
              <div>
                <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-200" />
                  <input type={afficherConfirm ? 'text' : 'password'}
                    name="confirmer_mot_de_passe"
                    value={formData.confirmer_mot_de_passe}
                    onChange={handleChange} placeholder="••••••••" required
                    className="input-field pl-12 pr-12" />
                  <button type="button"
                    onClick={() => setAfficherConfirm(!afficherConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-200">
                    {afficherConfirm ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex flex-col gap-3">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input type="checkbox" name="accepter_conditions"
                    checked={formData.accepter_conditions}
                    onChange={handleChange}
                    className="w-4 h-4 accent-primary-500 mt-0.5 flex-shrink-0" />
                  <span className="text-dark-400 text-sm">
                    J'accepte les{' '}
                    <Link to="/conditions"
                      className="text-primary-500 hover:underline">
                      Conditions d'utilisation
                    </Link>
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="recevoir_offres"
                    checked={formData.recevoir_offres}
                    onChange={handleChange}
                    className="w-4 h-4 accent-primary-500" />
                  <span className="text-dark-400 text-sm">
                    Recevoir les offres par email
                  </span>
                </label>
              </div>

              <button type="submit"
                className="btn-primary w-full h-12 flex items-center
                           justify-center gap-2 mt-2">
                Continuer → Choisir un abonnement
              </button>

              <div className="bg-dark-50 border border-dark-100 rounded-xl
                              p-4 text-center">
                <p className="text-dark-400 text-sm mb-1">Déjà membre ?</p>
                <Link to="/login"
                  className="text-primary-500 text-sm font-semibold hover:underline">
                  Se connecter →
                </Link>
              </div>
            </form>
          )}

          {/* ═══ ÉTAPE 2 — Choisir un abonnement ═══ */}
          {etape === 2 && (
            <div className="flex flex-col gap-4">
              <div className="mb-2">
                <h2 className="text-dark-800 text-2xl font-bold mb-1">
                  Choisissez votre abonnement
                </h2>
                <p className="text-dark-400 text-sm">
                  Sélectionnez la formule qui vous convient
                </p>
              </div>

              {/* Plans */}
              <div className="flex flex-col gap-3">
                {plans.length === 0 ? (
                  <div className="flex flex-col gap-3">
                    {[
                      { nom: 'Basic', prix: '25 000', duree: '30 jours', features: ['Accès salle illimité', 'Vestiaires inclus'] },
                      { nom: 'Standard', prix: '40 000', duree: '30 jours', features: ['Accès salle illimité', '8 cours par mois', 'Réservation en ligne'], populaire: true },
                      { nom: 'Premium', prix: '60 000', duree: '30 jours', features: ['Accès salle illimité', 'Cours illimités', 'Coaching personnalisé', 'Réservation en ligne'] },
                    ].map((plan, i) => (
                      <div key={i}
                        onClick={() => setPlanSelectionne(plan.nom)}
                        className={`rounded-xl p-4 border-2 cursor-pointer transition-all
                          ${planSelectionne === plan.nom
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-dark-100 bg-white hover:border-primary-200'
                          }`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center
                                            justify-center transition-all
                              ${planSelectionne === plan.nom
                                ? 'border-primary-500 bg-primary-500'
                                : 'border-dark-200'
                              }`}>
                              {planSelectionne === plan.nom && (
                                <FiCheck className="text-white text-xs" />
                              )}
                            </div>
                            <p className="text-dark-800 text-base font-bold">{plan.nom}</p>
                            {plan.populaire && (
                              <span className="badge-primary text-xs">Populaire</span>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-dark-800 text-lg font-bold">
                              {plan.prix} Ar
                            </p>
                            <p className="text-dark-400 text-xs">{plan.duree}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 ml-7">
                          {plan.features.map((f, j) => (
                            <span key={j} className="flex items-center gap-1
                                                      text-dark-400 text-xs">
                              <FiCheck className="text-secondary-500 text-xs" />
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  plans.map((plan, i) => (
                    <div key={i}
                      onClick={() => setPlanSelectionne(plan.id)}
                      className={`rounded-xl p-4 border-2 cursor-pointer transition-all
                        ${planSelectionne === plan.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-dark-100 bg-white hover:border-primary-200'
                        }`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center
                                          justify-center transition-all
                            ${planSelectionne === plan.id
                              ? 'border-primary-500 bg-primary-500'
                              : 'border-dark-200'
                            }`}>
                            {planSelectionne === plan.id && (
                              <FiCheck className="text-white text-xs" />
                            )}
                          </div>
                          <p className="text-dark-800 text-base font-bold">{plan.nom}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-dark-800 text-lg font-bold">
                            {parseInt(plan.prix).toLocaleString()} Ar
                          </p>
                          <p className="text-dark-400 text-xs">{plan.duree_jours} jours</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Option sans abonnement */}
              <div
                onClick={() => setPlanSelectionne('aucun')}
                className={`rounded-xl p-4 border-2 cursor-pointer transition-all
                  ${planSelectionne === 'aucun'
                    ? 'border-dark-400 bg-dark-50'
                    : 'border-dark-100 bg-white hover:border-dark-200'
                  }`}>
                <div className="flex items-center gap-2">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center
                                  justify-center transition-all
                    ${planSelectionne === 'aucun'
                      ? 'border-dark-400 bg-dark-400'
                      : 'border-dark-200'
                    }`}>
                    {planSelectionne === 'aucun' && (
                      <FiCheck className="text-white text-xs" />
                    )}
                  </div>
                  <p className="text-dark-400 text-sm">
                    Continuer sans abonnement pour l'instant
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  onClick={() => setEtape(1)}
                  className="btn-secondary flex-1 h-12">
                  ← Retour
                </button>
                <button
                  onClick={handleEtape2}
                  disabled={!planSelectionne}
                  className={`flex-1 h-12 rounded-lg font-semibold transition-all
                    ${planSelectionne
                      ? 'btn-primary'
                      : 'bg-dark-100 text-dark-200 cursor-not-allowed'
                    }`}>
                  Continuer →
                </button>
              </div>
            </div>
          )}

          {/* ═══ ÉTAPE 3 — Confirmation ═══ */}
          {etape === 3 && (
            <div className="flex flex-col gap-6">
              <div className="mb-2">
                <h2 className="text-dark-800 text-2xl font-bold mb-1">
                  Confirmation
                </h2>
                <p className="text-dark-400 text-sm">
                  Vérifiez vos informations avant de valider
                </p>
              </div>

              {/* Récap infos */}
              <div className="card p-5">
                <h4 className="text-dark-800 text-sm font-bold mb-4 flex items-center gap-2">
                  <FiUser className="text-primary-500" />
                  Informations personnelles
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Nom complet', value: `${formData.prenom} ${formData.nom}` },
                    { label: 'Email', value: formData.email },
                    { label: 'Téléphone', value: formData.telephone || '—' },
                    { label: 'Date de naissance', value: formData.date_naissance || '—' },
                    { label: 'Sexe', value: formData.sexe || '—' },
                  ].map((item, i) => (
                    <div key={i}>
                      <p className="text-dark-400 text-xs">{item.label}</p>
                      <p className="text-dark-800 text-sm font-semibold truncate">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setEtape(1)}
                  className="text-primary-500 text-xs mt-3 hover:underline">
                  Modifier →
                </button>
              </div>

              {/* Récap abonnement */}
              <div className="card p-5">
                <h4 className="text-dark-800 text-sm font-bold mb-3 flex items-center gap-2">
                  <FiCheck className="text-secondary-500" />
                  Abonnement choisi
                </h4>
                {planSelectionne === 'aucun' ? (
                  <p className="text-dark-400 text-sm">Sans abonnement pour l'instant</p>
                ) : (
                  <div className="bg-primary-50 rounded-lg p-3 border border-primary-100">
                    <p className="text-primary-500 text-base font-bold">
                      {typeof planSelectionne === 'string'
                        ? planSelectionne
                        : plans.find(p => p.id === planSelectionne)?.nom || planSelectionne
                      }
                    </p>
                    <p className="text-dark-400 text-xs mt-1">
                      L'abonnement sera activé par l'administrateur
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setEtape(2)}
                  className="text-primary-500 text-xs mt-3 hover:underline">
                  Modifier →
                </button>
              </div>

              {/* Boutons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setEtape(2)}
                  className="btn-secondary flex-1 h-12">
                  ← Retour
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={chargement}
                  className="btn-primary flex-1 h-12 flex items-center
                             justify-center gap-2">
                  {chargement ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white
                                      border-t-transparent rounded-full animate-spin" />
                      Création...
                    </>
                  ) : (
                    '✅ Créer mon compte'
                  )}
                </button>
              </div>

              <p className="text-center text-dark-400 text-xs">
                En créant votre compte vous acceptez nos{' '}
                <Link to="/conditions" className="text-primary-500 hover:underline">
                  Conditions d'utilisation
                </Link>
              </p>
            </div>
          )}

          {/* Footer */}
          <p className="text-center text-dark-200 text-xs mt-6">
            © 2026 GymPro. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  )
}