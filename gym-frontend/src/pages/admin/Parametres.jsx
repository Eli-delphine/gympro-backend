import { useState } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import {
  FiUser, FiHome, FiBell, FiLock,
  FiCreditCard, FiUsers, FiSliders, FiSave
} from 'react-icons/fi'

export default function AdminParametres() {
  const { utilisateur } = useAuth()
  const [ongletActif, setOngletActif] = useState('profil')
  const [toggles, setToggles] = useState({
    inscriptions_en_ligne: true,
    liste_attente: true,
    notifications_email: true,
    renouvellement_auto: false,
    rappel_expiration: true,
    mode_maintenance: false,
  })

  const menuItems = [
    { id: 'profil', icon: <FiUser />, label: 'Profil administrateur' },
    { id: 'salle', icon: <FiHome />, label: 'Informations de la salle' },
    { id: 'notifications', icon: <FiBell />, label: 'Notifications' },
    { id: 'securite', icon: <FiLock />, label: 'Sécurité' },
    { id: 'preferences', icon: <FiSliders />, label: 'Préférences générales' },
  ]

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
    <AdminLayout titre="Paramètres">
      <div className="flex gap-6">

        {/* ─── MENU GAUCHE ────────────────────────────── */}
        <div className="w-56 flex-shrink-0">
          <div className="card p-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setOngletActif(item.id)}
                className={`w-full flex items-center gap-3 px-3 h-11 rounded-lg
                            text-sm font-medium transition-all text-left
                  ${ongletActif === item.id
                    ? 'bg-primary-50 text-primary-500 border-l-4 border-primary-500 pl-2'
                    : 'text-dark-400 hover:bg-dark-50'
                  }`}>
                <span>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ─── CONTENU DROITE ─────────────────────────── */}
        <div className="flex-1 flex flex-col gap-6">

          {/* PROFIL */}
          {ongletActif === 'profil' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-dark-800 text-lg font-bold">
                  Profil administrateur
                </h3>
                <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
                  <FiSave /> Sauvegarder
                </button>
              </div>

              <div className="flex gap-6">
                {/* Avatar */}
                <div className="flex flex-col items-center gap-3">
                  <div className="w-24 h-24 bg-gradient-to-br from-primary-400
                                  to-primary-600 rounded-full flex items-center
                                  justify-center text-white text-3xl font-bold">
                    {utilisateur?.nom?.[0]}{utilisateur?.prenom?.[0]}
                  </div>
                  <button className="text-primary-500 text-sm hover:underline">
                    Changer la photo
                  </button>
                </div>

                {/* Formulaire */}
                <div className="flex-1 grid grid-cols-2 gap-4">
                  {[
                    { label: 'Nom complet', value: `${utilisateur?.nom} ${utilisateur?.prenom}`, type: 'text' },
                    { label: 'Adresse email', value: utilisateur?.email, type: 'email' },
                    { label: 'Téléphone', value: utilisateur?.telephone || '', type: 'tel' },
                    { label: 'Rôle', value: 'Administrateur', type: 'text', disabled: true },
                  ].map((f, i) => (
                    <div key={i}>
                      <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                        {f.label}
                      </label>
                      <input
                        type={f.type}
                        defaultValue={f.value}
                        disabled={f.disabled}
                        className={`input-field ${f.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SALLE */}
          {ongletActif === 'salle' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-dark-800 text-lg font-bold">
                  Informations de la salle
                </h3>
                <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
                  <FiSave /> Sauvegarder
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Nom de la salle', value: 'GymPro Antananarivo', type: 'text' },
                  { label: 'Téléphone', value: '+261 20 22 000 00', type: 'tel' },
                  { label: 'Email contact', value: 'contact@gympro.mg', type: 'email' },
                  { label: 'Site web', value: 'www.gympro.mg', type: 'text' },
                  { label: 'Heure ouverture', value: '06:00', type: 'time' },
                  { label: 'Heure fermeture', value: '21:00', type: 'time' },
                  { label: 'Capacité maximale', value: '150', type: 'number' },
                ].map((f, i) => (
                  <div key={i}>
                    <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                      {f.label}
                    </label>
                    <input
                      type={f.type}
                      defaultValue={f.value}
                      className="input-field"
                    />
                  </div>
                ))}

                <div className="col-span-2">
                  <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                    Adresse complète
                  </label>
                  <textarea
                    defaultValue="Lot 123, Analakely, Antananarivo 101, Madagascar"
                    className="input-field h-20 resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {ongletActif === 'notifications' && (
            <div className="card p-6">
              <h3 className="text-dark-800 text-lg font-bold mb-6">
                Notifications
              </h3>

              <div className="flex flex-col gap-0 divide-y divide-dark-100">
                {[
                  { id: 'inscriptions_en_ligne', titre: 'Nouvelles inscriptions', desc: 'Recevoir un email à chaque nouveau membre' },
                  { id: 'notifications_email', titre: 'Notifications email membres', desc: 'Envoyer emails automatiques aux membres' },
                  { id: 'rappel_expiration', titre: 'Rappel expiration abonnement', desc: 'Email 7 jours avant expiration' },
                  { id: 'renouvellement_auto', titre: 'Renouvellement automatique', desc: 'Renouveler les abonnements expirés' },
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

          {/* SÉCURITÉ */}
          {ongletActif === 'securite' && (
            <div className="card p-6">
              <h3 className="text-dark-800 text-lg font-bold mb-6">
                Sécurité et mot de passe
              </h3>

              <div className="max-w-md flex flex-col gap-4">
                {[
                  { label: 'Mot de passe actuel', placeholder: '••••••••' },
                  { label: 'Nouveau mot de passe', placeholder: '••••••••' },
                  { label: 'Confirmer le mot de passe', placeholder: '••••••••' },
                ].map((f, i) => (
                  <div key={i}>
                    <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                      {f.label}
                    </label>
                    <input
                      type="password"
                      placeholder={f.placeholder}
                      className="input-field"
                    />
                  </div>
                ))}

                <button className="btn-primary h-11 w-full mt-2">
                  Changer le mot de passe
                </button>
              </div>
            </div>
          )}

          {/* PRÉFÉRENCES */}
          {ongletActif === 'preferences' && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-dark-800 text-lg font-bold">
                  Préférences générales
                </h3>
                <button className="btn-primary h-9 px-4 text-sm flex items-center gap-2">
                  <FiSave /> Sauvegarder
                </button>
              </div>

              <div className="flex flex-col gap-0 divide-y divide-dark-100 mb-6">
                {[
                  { id: 'inscriptions_en_ligne', titre: 'Inscriptions en ligne', desc: 'Autoriser les nouvelles inscriptions' },
                  { id: 'liste_attente', titre: 'Liste d\'attente', desc: 'Activer si session complète' },
                  { id: 'mode_maintenance', titre: 'Mode maintenance', desc: 'Désactiver l\'accès au site' },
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

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Délai rappel expiration', options: ['3 jours', '7 jours', '14 jours'] },
                  { label: 'Délai annulation réservation', options: ['1 heure', '2 heures', '24 heures'] },
                ].map((f, i) => (
                  <div key={i}>
                    <label className="block text-dark-800 text-sm font-semibold mb-1.5">
                      {f.label}
                    </label>
                    <select className="input-field">
                      {f.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}