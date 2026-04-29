import { useState } from 'react'
import MemberLayout from '../../components/member/MemberLayout'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/api'
import {
  FiUser, FiMail, FiPhone, FiCalendar,
  FiMapPin, FiLock, FiEye, FiEyeOff,
  FiBell, FiSave, FiEdit
} from 'react-icons/fi'

export default function MemberProfil() {
  const { utilisateur } = useAuth()
  const [onglet, setOnglet] = useState('info')
  const [modifierMode, setModifierMode] = useState(false)
  const [chargement, setChargement] = useState(false)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  const [afficherMdp, setAfficherMdp] = useState({
    actuel: false, nouveau: false, confirmer: false
  })

  const [formProfil, setFormProfil] = useState({
    nom: utilisateur?.nom || '',
    prenom: utilisateur?.prenom || '',
    telephone: utilisateur?.telephone || '',
    date_naissance: utilisateur?.date_naissance?.split('T')[0] || '',
    sexe: utilisateur?.sexe || '',
    adresse: utilisateur?.adresse || '',
  })

  const [formMdp, setFormMdp] = useState({
    ancien_mot_de_passe: '',
    nouveau_mot_de_passe: '',
    confirmer: '',
  })

  const [toggles, setToggles] = useState({
    rappel_cours: true,
    confirmation_resa: true,
    expiration_abo: true,
    offres: false,
    annulation: true,
  })

  const handleSauvegarderProfil = async (e) => {
    e.preventDefault()
    setChargement(true)
    setMessage('')
    setErreur('')
    try {
      await authService.mettreAJourProfil(formProfil)
      setMessage('Profil mis à jour avec succès !')
      setModifierMode(false)
    } catch (error) {
      setErreur(error.response?.data?.message || 'Erreur mise à jour')
    } finally {
      setChargement(false)
    }
  }

  const handleChangerMdp = async (e) => {
    e.preventDefault()
    if (formMdp.nouveau_mot_de_passe !== formMdp.confirmer) {
      setErreur('Les mots de passe ne correspondent pas')
      return
    }
    setChargement(true)
    setMessage('')
    setErreur('')
    try {
      await authService.changerMotDePasse({
        ancien_mot_de_passe: formMdp.ancien_mot_de_passe,
        nouveau_mot_de_passe: formMdp.nouveau_mot_de_passe,
      })
      setMessage('Mot de passe changé avec succès !')
      setFormMdp({ ancien_mot_de_passe: '', nouveau_mot_de_passe: '', confirmer: '' })
    } catch (error) {
      setErreur(error.response?.data?.message || 'Erreur changement mot de passe')
    } finally {
      setChargement(false)
    }
  }

  const initiales = utilisateur
    ? `${utilisateur.nom[0]}${utilisateur.prenom[0]}`
    : 'MB'

  const Toggle = ({ id }) => (
    <button
      onClick={() => setToggles(prev => ({ ...prev, [id]: !prev[id] }))}
      className={`w-11 h-6 rounded-full transition-all relative flex-shrink-0
        ${toggles[id] ? 'bg-primary-500' : 'bg-dark-100'}`}>
      <div className={`w-4 h-4 bg-white rounded-full absolute top-1
                       transition-all ${toggles[id] ? 'left-6' : 'left-1'}`} />
    </button>
  )

  return (
    <MemberLayout titre="Mon Profil">
      <div className="flex flex-col lg:flex-row gap-6">

        {/* ─── COLONNE GAUCHE ─────────────────────────── */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="card p-6 text-center">
            {/* Avatar */}
            <div className="w-20 h-20 bg-gradient-to-br from-secondary-500
                            to-primary-500 rounded-full flex items-center
                            justify-center text-white text-2xl font-bold
                            mx-auto mb-4">
              {initiales}
            </div>

            <h3 className="text-dark-800 text-lg font-bold mb-1">
              {utilisateur?.nom} {utilisateur?.prenom}
            </h3>
            <p className="text-dark-400 text-sm mb-3">{utilisateur?.email}</p>

            <div className="flex gap-2 justify-center mb-4">
              <span className="badge-success">● Actif</span>
              <span className="badge-primary">Membre</span>
            </div>

            <div className="h-px bg-dark-100 mb-4" />

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Cours ce mois', valeur: '0' },
                { label: 'Présence', valeur: '0%' },
                { label: 'Réservations', valeur: '0' },
                { label: 'Note donnée', valeur: '—' },
              ].map((s, i) => (
                <div key={i} className="bg-dark-50 rounded-lg p-2">
                  <p className="text-dark-800 text-base font-bold">{s.valeur}</p>
                  <p className="text-dark-400 text-xs">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="h-px bg-dark-100 mb-4" />

            {/* Info rapide */}
            <div className="flex flex-col gap-2 text-left">
              {[
                { icon: <FiMail />, value: utilisateur?.email },
                { icon: <FiPhone />, value: utilisateur?.telephone || 'Non renseigné' },
                { icon: <FiMapPin />, value: utilisateur?.adresse || 'Non renseigné' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-dark-400 text-sm flex-shrink-0">
                    {item.icon}
                  </span>
                  <span className="text-dark-400 text-xs truncate">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Menu navigation */}
          <div className="card p-2 mt-4">
            {[
              { id: 'info', icon: <FiUser />, label: 'Informations' },
              { id: 'securite', icon: <FiLock />, label: 'Sécurité' },
              { id: 'notifications', icon: <FiBell />, label: 'Notifications' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setOnglet(item.id)}
                className={`w-full flex items-center gap-3 px-3 h-10 rounded-lg
                            text-sm font-medium transition-all text-left
                  ${onglet === item.id
                    ? 'bg-primary-50 text-primary-500'
                    : 'text-dark-400 hover:bg-dark-50'
                  }`}>
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ─── COLONNE DROITE ─────────────────────────── */}
        <div className="flex-1 flex flex-col gap-6">

          {/* Messages */}
          {message && (
            <div className="bg-secondary-50 border border-secondary-100
                            rounded-lg px-4 py-3">
              <p className="text-secondary-500 text-sm font-medium">
                ✅ {message}
              </p>
            </div>
          )}
          {erreur && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <p className="text-red-500 text-sm font-medium">❌ {erreur}</p>
            </div>
          )}

          {/* INFORMATIONS */}
          {onglet === 'info' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-dark-800 text-lg font-bold">
                  Informations personnelles
                </h3>
                <button
                  onClick={() => setModifierMode(!modifierMode)}
                  className="btn-secondary h-9 px-4 text-sm flex items-center gap-2">
                  <FiEdit className="text-sm" />
                  {modifierMode ? 'Annuler' : 'Modifier'}
                </button>
              </div>

              {!modifierMode ? (
                /* Vue lecture */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    { label: 'Nom complet', value: `${utilisateur?.nom} ${utilisateur?.prenom}`, icon: <FiUser /> },
                    { label: 'Email', value: utilisateur?.email, icon: <FiMail /> },
                    { label: 'Téléphone', value: utilisateur?.telephone || 'Non renseigné', icon: <FiPhone /> },
                    { label: 'Date de naissance', value: utilisateur?.date_naissance ? new Date(utilisateur.date_naissance).toLocaleDateString('fr-FR') : 'Non renseigné', icon: <FiCalendar /> },
                    { label: 'Sexe', value: utilisateur?.sexe || 'Non renseigné', icon: <FiUser /> },
                    { label: 'Adresse', value: utilisateur?.adresse || 'Non renseigné', icon: <FiMapPin /> },
                  ].map((item, i) => (
                    <div key={i} className="border-b border-dark-100 pb-3">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-dark-400 text-xs">{item.icon}</span>
                        <p className="text-dark-400 text-xs font-semibold uppercase tracking-wider">
                          {item.label}
                        </p>
                      </div>
                      <p className="text-dark-800 text-sm font-semibold">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                /* Formulaire modification */
                <form onSubmit={handleSauvegarderProfil}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        Nom
                      </label>
                      <input
                        type="text"
                        value={formProfil.nom}
                        onChange={(e) => setFormProfil({ ...formProfil, nom: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        Prénom
                      </label>
                      <input
                        type="text"
                        value={formProfil.prenom}
                        onChange={(e) => setFormProfil({ ...formProfil, prenom: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        Téléphone
                      </label>
                      <input
                        type="tel"
                        value={formProfil.telephone}
                        onChange={(e) => setFormProfil({ ...formProfil, telephone: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        Date de naissance
                      </label>
                      <input
                        type="date"
                        value={formProfil.date_naissance}
                        onChange={(e) => setFormProfil({ ...formProfil, date_naissance: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        Sexe
                      </label>
                      <select
                        value={formProfil.sexe}
                        onChange={(e) => setFormProfil({ ...formProfil, sexe: e.target.value })}
                        className="input-field">
                        <option value="">Sélectionner</option>
                        <option value="homme">Homme</option>
                        <option value="femme">Femme</option>
                        <option value="autre">Autre</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        Adresse
                      </label>
                      <input
                        type="text"
                        value={formProfil.adresse}
                        onChange={(e) => setFormProfil({ ...formProfil, adresse: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={chargement}
                    className="btn-primary h-11 px-8 flex items-center gap-2">
                    <FiSave />
                    {chargement ? 'Sauvegarde...' : 'Sauvegarder'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* SÉCURITÉ */}
          {onglet === 'securite' && (
            <div className="card p-6">
              <h3 className="text-dark-800 text-lg font-bold mb-6">
                Sécurité et mot de passe
              </h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Changer mot de passe */}
                <div>
                  <h4 className="text-dark-800 text-base font-semibold mb-4">
                    Changer le mot de passe
                  </h4>
                  <form onSubmit={handleChangerMdp}
                    className="flex flex-col gap-4">
                    {[
                      { label: 'Mot de passe actuel', key: 'ancien_mot_de_passe', show: 'actuel' },
                      { label: 'Nouveau mot de passe', key: 'nouveau_mot_de_passe', show: 'nouveau' },
                      { label: 'Confirmer le mot de passe', key: 'confirmer', show: 'confirmer' },
                    ].map((f) => (
                      <div key={f.key}>
                        <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                          {f.label}
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-200" />
                          <input
                            type={afficherMdp[f.show] ? 'text' : 'password'}
                            value={formMdp[f.key]}
                            onChange={(e) => setFormMdp({ ...formMdp, [f.key]: e.target.value })}
                            placeholder="••••••••"
                            required
                            className="input-field pl-12 pr-12"
                          />
                          <button
                            type="button"
                            onClick={() => setAfficherMdp(prev => ({
                              ...prev, [f.show]: !prev[f.show]
                            }))}
                            className="absolute right-4 top-1/2 -translate-y-1/2
                                       text-dark-200 hover:text-dark-400">
                            {afficherMdp[f.show] ? <FiEyeOff /> : <FiEye />}
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="submit"
                      disabled={chargement}
                      className="btn-primary h-11 flex items-center justify-center gap-2">
                      <FiLock />
                      {chargement ? 'Changement...' : 'Changer le mot de passe'}
                    </button>
                  </form>
                </div>

                {/* Statut sécurité */}
                <div>
                  <h4 className="text-dark-800 text-base font-semibold mb-4">
                    Statut du compte
                  </h4>
                  <div className="flex flex-col gap-3">
                    {[
                      { titre: 'Compte sécurisé', desc: 'Connexion SSL active', badge: 'badge-success', couleur: 'bg-secondary-50' },
                      { titre: 'Email vérifié', desc: utilisateur?.email, badge: 'badge-primary', couleur: 'bg-primary-50' },
                      { titre: 'Compte actif', desc: 'Votre compte est en bonne santé', badge: 'badge-success', couleur: 'bg-secondary-50' },
                    ].map((item, i) => (
                      <div key={i}
                        className={`${item.couleur} rounded-xl p-4 flex items-center justify-between`}>
                        <div>
                          <p className="text-dark-800 text-sm font-semibold">
                            {item.titre}
                          </p>
                          <p className="text-dark-400 text-xs">{item.desc}</p>
                        </div>
                        <span className={item.badge}>Actif</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {onglet === 'notifications' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-dark-800 text-lg font-bold">
                  Préférences de notifications
                </h3>
                <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
                  <FiSave /> Sauvegarder
                </button>
              </div>

              <div className="flex flex-col gap-0 divide-y divide-dark-100">
                {[
                  { id: 'confirmation_resa', titre: 'Confirmation de réservation', desc: 'Email après chaque réservation' },
                  { id: 'rappel_cours', titre: 'Rappel de cours', desc: '24h avant chaque cours réservé' },
                  { id: 'expiration_abo', titre: 'Expiration abonnement', desc: '7 jours avant expiration' },
                  { id: 'annulation', titre: 'Annulation de session', desc: 'Si un cours est annulé' },
                  { id: 'offres', titre: 'Offres et promotions', desc: 'Nouvelles offres de la salle' },
                ].map((item) => (
                  <div key={item.id}
                    className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-dark-800 text-sm font-semibold">
                        {item.titre}
                      </p>
                      <p className="text-dark-400 text-xs">{item.desc}</p>
                    </div>
                    <Toggle id={item.id} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </MemberLayout>
  )
}