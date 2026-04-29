import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { membresService } from '../../services/api'
import {
  FiUsers, FiUserPlus, FiSearch,
  FiEye, FiEdit, FiTrash2, FiX, FiSave
} from 'react-icons/fi'

export default function AdminMembres() {
  const [membres, setMembres] = useState([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [statut, setStatut] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({})
  const [onglet, setOnglet] = useState('tous')

  // Modals
  const [modalAjouter, setModalAjouter] = useState(false)
  const [modalModifier, setModalModifier] = useState(false)
  const [modalVoir, setModalVoir] = useState(false)
  const [membreSelectionne, setMembreSelectionne] = useState(null)

  const [nouveauMembre, setNouveauMembre] = useState({
    nom: '', prenom: '', email: '', telephone: '',
    date_naissance: '', sexe: '', adresse: '',
    mot_de_passe: 'GymPass123!'
  })

  const [membreModifie, setMembreModifie] = useState({
    nom: '', prenom: '', telephone: '',
    date_naissance: '', sexe: '', adresse: '', actif: true
  })

  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  useEffect(() => {
    chargerMembres()
  }, [recherche, statut, page])

  const chargerMembres = async () => {
    try {
      setChargement(true)
      const response = await membresService.lister({
        page, limite: 10, recherche, statut
      })
      setMembres(response.data.membres)
      setPagination(response.data.pagination)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }

  // ─── AJOUTER ──────────────────────────────────────
  const handleAjouter = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await membresService.creer(nouveauMembre)
      setSucces('Membre créé avec succès !')
      setModalAjouter(false)
      setNouveauMembre({
        nom: '', prenom: '', email: '', telephone: '',
        date_naissance: '', sexe: '', adresse: '',
        mot_de_passe: 'GymPass123!'
      })
      chargerMembres()
      setTimeout(() => setSucces(''), 3000)
    } catch (error) {
      setErreur(error.response?.data?.message || 'Erreur création membre')
    }
  }

  // ─── OUVRIR MODIFIER ──────────────────────────────
  const ouvrirModifier = (membre) => {
    setMembreSelectionne(membre)
    setMembreModifie({
      nom: membre.nom,
      prenom: membre.prenom,
      telephone: membre.telephone || '',
      date_naissance: membre.date_naissance?.split('T')[0] || '',
      sexe: membre.sexe || '',
      adresse: membre.adresse || '',
      actif: membre.actif
    })
    setModalModifier(true)
  }

  // ─── MODIFIER ─────────────────────────────────────
  const handleModifier = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await membresService.modifier(membreSelectionne.id, membreModifie)
      setSucces('Membre modifié avec succès !')
      setModalModifier(false)
      chargerMembres()
      setTimeout(() => setSucces(''), 3000)
    } catch (error) {
      setErreur(error.response?.data?.message || 'Erreur modification')
    }
  }

  // ─── SUPPRIMER ────────────────────────────────────
  const handleSupprimer = async (membre) => {
    if (!window.confirm(
      `Désactiver le compte de ${membre.nom} ${membre.prenom} ?`
    )) return
    try {
      await membresService.desactiver(membre.id)
      setSucces('Membre désactivé avec succès !')
      chargerMembres()
      setTimeout(() => setSucces(''), 3000)
    } catch (error) {
      setErreur('Erreur désactivation membre')
    }
  }

  // ─── VOIR DÉTAILS ─────────────────────────────────
  const ouvrirVoir = async (membre) => {
    try {
      const response = await membresService.obtenir(membre.id)
      setMembreSelectionne(response.data)
      setModalVoir(true)
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const onglets = [
    { id: 'tous', label: 'Tous', statut: '' },
    { id: 'actifs', label: 'Actifs', statut: 'actif' },
    { id: 'inactifs', label: 'Inactifs', statut: 'inactif' },
  ]

  return (
    <AdminLayout titre="Membres">
      <div className="flex flex-col gap-6">

        {/* Messages succès/erreur */}
        {succes && (
          <div className="bg-secondary-50 border border-secondary-100
                          rounded-lg px-4 py-3">
            <p className="text-secondary-500 text-sm font-medium">✅ {succes}</p>
          </div>
        )}
        {erreur && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <p className="text-red-500 text-sm font-medium">❌ {erreur}</p>
          </div>
        )}

        {/* ─── STATS ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total membres', valeur: pagination?.total || 0, couleur: 'bg-primary-50 text-primary-500' },
            { label: 'Membres actifs', valeur: membres.filter(m => m.actif).length, couleur: 'bg-secondary-50 text-secondary-500' },
            { label: 'Membres inactifs', valeur: membres.filter(m => !m.actif).length, couleur: 'bg-red-50 text-red-500' },
          ].map((s, i) => (
            <div key={i} className="card p-4 flex items-center gap-4">
              <div className={`w-10 h-10 ${s.couleur} rounded-xl
                              flex items-center justify-center`}>
                <FiUsers />
              </div>
              <div>
                <p className="text-dark-400 text-xs">{s.label}</p>
                <p className="text-dark-800 text-xl font-bold">{s.valeur}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ─── TABLE ──────────────────────────────────── */}
        <div className="card">
          <div className="p-5 border-b border-dark-100">
            <div className="flex flex-col sm:flex-row sm:items-center
                            justify-between gap-4">
              <div>
                <h3 className="text-dark-800 text-lg font-bold">
                  Liste des membres
                </h3>
                <p className="text-dark-400 text-sm">
                  {pagination?.total || 0} membres au total
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2
                                       text-dark-200" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={recherche}
                    onChange={(e) => {
                      setRecherche(e.target.value)
                      setPage(1)
                    }}
                    className="pl-9 pr-4 h-9 bg-dark-50 border border-dark-100
                               rounded-lg text-sm focus:outline-none
                               focus:border-primary-500 w-48"
                  />
                </div>
                <button
                  onClick={() => setModalAjouter(true)}
                  className="btn-primary h-9 px-4 text-sm
                             flex items-center gap-2">
                  <FiUserPlus />
                  Nouveau membre
                </button>
              </div>
            </div>

            {/* Onglets */}
            <div className="flex gap-1 mt-4">
              {onglets.map((o) => (
                <button
                  key={o.id}
                  onClick={() => {
                    setOnglet(o.id)
                    setStatut(o.statut)
                    setPage(1)
                  }}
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

          {/* Tableau */}
          {chargement ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-500
                              border-t-transparent rounded-full animate-spin" />
            </div>
          ) : membres.length === 0 ? (
            <div className="flex flex-col items-center justify-center
                            py-16 text-dark-200">
              <FiUsers className="text-4xl mb-3" />
              <p className="text-base font-medium">Aucun membre trouvé</p>
              <button
                onClick={() => setModalAjouter(true)}
                className="btn-primary px-6 py-2 text-sm mt-4">
                Ajouter un membre
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-dark-50 border-b border-dark-100">
                    {['Membre', 'Email', 'Téléphone', 'Abonnement',
                      'Inscription', 'Statut', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left
                                             text-dark-400 text-xs font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {membres.map((membre) => (
                    <tr key={membre.id}
                      className="border-b border-dark-100 hover:bg-dark-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br
                                          from-primary-400 to-primary-600
                                          rounded-full flex items-center
                                          justify-center text-white text-xs
                                          font-bold flex-shrink-0">
                            {membre.nom[0]}{membre.prenom[0]}
                          </div>
                          <div>
                            <p className="text-dark-800 text-sm font-semibold">
                              {membre.nom} {membre.prenom}
                            </p>
                            <p className="text-dark-400 text-xs">Membre</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {membre.email}
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {membre.telephone || '—'}
                      </td>
                      <td className="px-4 py-3">
                        {membre.plan_abonnement ? (
                          <span className="badge-primary">
                            {membre.plan_abonnement}
                          </span>
                        ) : (
                          <span className="text-dark-200 text-sm">Aucun</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {new Date(membre.created_at)
                          .toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3">
                        {membre.actif ? (
                          <span className="badge-success">● Actif</span>
                        ) : (
                          <span className="badge-danger">● Inactif</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {/* Voir */}
                          <button
                            onClick={() => ouvrirVoir(membre)}
                            className="w-8 h-8 bg-dark-50 border border-dark-100
                                       rounded-lg flex items-center justify-center
                                       text-dark-400 hover:text-primary-500
                                       hover:border-primary-500 transition-all"
                            title="Voir détails">
                            <FiEye className="text-sm" />
                          </button>
                          {/* Modifier */}
                          <button
                            onClick={() => ouvrirModifier(membre)}
                            className="w-8 h-8 bg-dark-50 border border-dark-100
                                       rounded-lg flex items-center justify-center
                                       text-dark-400 hover:text-primary-500
                                       hover:border-primary-500 transition-all"
                            title="Modifier">
                            <FiEdit className="text-sm" />
                          </button>
                          {/* Supprimer */}
                          <button
                            onClick={() => handleSupprimer(membre)}
                            className="w-8 h-8 bg-dark-50 border border-dark-100
                                       rounded-lg flex items-center justify-center
                                       text-dark-400 hover:text-red-500
                                       hover:border-red-500 transition-all"
                            title="Désactiver">
                            <FiTrash2 className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination?.pages > 1 && (
            <div className="flex items-center justify-between px-5 py-4
                            border-t border-dark-100">
              <p className="text-dark-400 text-sm">
                Affichage {(page - 1) * 10 + 1}-
                {Math.min(page * 10, pagination?.total)} sur {pagination?.total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 border border-dark-100 rounded-lg
                             flex items-center justify-center text-dark-400
                             disabled:opacity-50 hover:border-primary-500
                             hover:text-primary-500 transition-all text-sm">
                  ‹
                </button>
                {Array.from({ length: pagination?.pages }, (_, i) => i + 1)
                  .slice(Math.max(0, page - 2), page + 2)
                  .map((p) => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`w-8 h-8 border rounded-lg flex items-center
                                 justify-center text-sm font-medium transition-all
                        ${p === page
                          ? 'bg-primary-500 text-white border-primary-500'
                          : 'border-dark-100 text-dark-400 hover:border-primary-500'
                        }`}>
                      {p}
                    </button>
                  ))}
                <button
                  onClick={() => setPage(p => Math.min(pagination?.pages, p + 1))}
                  disabled={page === pagination?.pages}
                  className="w-8 h-8 border border-dark-100 rounded-lg
                             flex items-center justify-center text-dark-400
                             disabled:opacity-50 hover:border-primary-500
                             hover:text-primary-500 transition-all text-sm">
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ MODAL AJOUTER MEMBRE ═══ */}
      {modalAjouter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50
                        flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg
                          max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6
                            border-b border-dark-100">
              <h3 className="text-dark-800 text-xl font-bold">
                Ajouter un membre
              </h3>
              <button
                onClick={() => {
                  setModalAjouter(false)
                  setErreur('')
                }}
                className="w-8 h-8 bg-dark-50 rounded-lg flex items-center
                           justify-center text-dark-400 hover:text-dark-800">
                <FiX />
              </button>
            </div>

            {erreur && (
              <div className="mx-6 mt-4 bg-red-50 border border-red-200
                              rounded-lg px-4 py-3">
                <p className="text-red-500 text-sm">❌ {erreur}</p>
              </div>
            )}

            <form onSubmit={handleAjouter} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">Nom</label>
                  <input type="text"
                    value={nouveauMembre.nom}
                    onChange={(e) => setNouveauMembre({
                      ...nouveauMembre, nom: e.target.value
                    })}
                    required className="input-field"
                    placeholder="Rakoto" />
                </div>
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">Prénom</label>
                  <input type="text"
                    value={nouveauMembre.prenom}
                    onChange={(e) => setNouveauMembre({
                      ...nouveauMembre, prenom: e.target.value
                    })}
                    required className="input-field"
                    placeholder="Jean" />
                </div>
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">Email</label>
                <input type="email"
                  value={nouveauMembre.email}
                  onChange={(e) => setNouveauMembre({
                    ...nouveauMembre, email: e.target.value
                  })}
                  required className="input-field"
                  placeholder="jean@gmail.com" />
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">Téléphone</label>
                <input type="tel"
                  value={nouveauMembre.telephone}
                  onChange={(e) => setNouveauMembre({
                    ...nouveauMembre, telephone: e.target.value
                  })}
                  className="input-field"
                  placeholder="+261 34 00 000 00" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">
                    Date de naissance
                  </label>
                  <input type="date"
                    value={nouveauMembre.date_naissance}
                    onChange={(e) => setNouveauMembre({
                      ...nouveauMembre, date_naissance: e.target.value
                    })}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">Sexe</label>
                  <select
                    value={nouveauMembre.sexe}
                    onChange={(e) => setNouveauMembre({
                      ...nouveauMembre, sexe: e.target.value
                    })}
                    className="input-field">
                    <option value="">Sélectionner</option>
                    <option value="homme">Homme</option>
                    <option value="femme">Femme</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">Adresse</label>
                <input type="text"
                  value={nouveauMembre.adresse}
                  onChange={(e) => setNouveauMembre({
                    ...nouveauMembre, adresse: e.target.value
                  })}
                  className="input-field"
                  placeholder="Antananarivo" />
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">
                  Mot de passe initial
                </label>
                <input type="text"
                  value={nouveauMembre.mot_de_passe}
                  onChange={(e) => setNouveauMembre({
                    ...nouveauMembre, mot_de_passe: e.target.value
                  })}
                  className="input-field"
                  placeholder="GymPass123!" />
                <p className="text-dark-400 text-xs mt-1">
                  Le membre pourra changer son mot de passe après connexion
                </p>
              </div>

              <div className="flex gap-3 mt-2">
                <button type="button"
                  onClick={() => {
                    setModalAjouter(false)
                    setErreur('')
                  }}
                  className="btn-secondary flex-1 h-11">
                  Annuler
                </button>
                <button type="submit"
                  className="btn-primary flex-1 h-11 flex items-center
                             justify-center gap-2">
                  <FiUserPlus />
                  Créer le membre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ MODAL MODIFIER MEMBRE ═══ */}
      {modalModifier && membreSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50
                        flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg
                          max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6
                            border-b border-dark-100">
              <h3 className="text-dark-800 text-xl font-bold">
                Modifier le membre
              </h3>
              <button
                onClick={() => {
                  setModalModifier(false)
                  setErreur('')
                }}
                className="w-8 h-8 bg-dark-50 rounded-lg flex items-center
                           justify-center text-dark-400 hover:text-dark-800">
                <FiX />
              </button>
            </div>

            {erreur && (
              <div className="mx-6 mt-4 bg-red-50 border border-red-200
                              rounded-lg px-4 py-3">
                <p className="text-red-500 text-sm">❌ {erreur}</p>
              </div>
            )}

            <form onSubmit={handleModifier} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">Nom</label>
                  <input type="text"
                    value={membreModifie.nom}
                    onChange={(e) => setMembreModifie({
                      ...membreModifie, nom: e.target.value
                    })}
                    required className="input-field" />
                </div>
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">Prénom</label>
                  <input type="text"
                    value={membreModifie.prenom}
                    onChange={(e) => setMembreModifie({
                      ...membreModifie, prenom: e.target.value
                    })}
                    required className="input-field" />
                </div>
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">Téléphone</label>
                <input type="tel"
                  value={membreModifie.telephone}
                  onChange={(e) => setMembreModifie({
                    ...membreModifie, telephone: e.target.value
                  })}
                  className="input-field" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">
                    Date de naissance
                  </label>
                  <input type="date"
                    value={membreModifie.date_naissance}
                    onChange={(e) => setMembreModifie({
                      ...membreModifie, date_naissance: e.target.value
                    })}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-dark-800 text-sm
                                    font-semibold mb-1.5">Sexe</label>
                  <select
                    value={membreModifie.sexe}
                    onChange={(e) => setMembreModifie({
                      ...membreModifie, sexe: e.target.value
                    })}
                    className="input-field">
                    <option value="">Sélectionner</option>
                    <option value="homme">Homme</option>
                    <option value="femme">Femme</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">Adresse</label>
                <input type="text"
                  value={membreModifie.adresse}
                  onChange={(e) => setMembreModifie({
                    ...membreModifie, adresse: e.target.value
                  })}
                  className="input-field" />
              </div>

              <div>
                <label className="block text-dark-800 text-sm
                                  font-semibold mb-1.5">Statut</label>
                <select
                  value={membreModifie.actif}
                  onChange={(e) => setMembreModifie({
                    ...membreModifie, actif: e.target.value === 'true'
                  })}
                  className="input-field">
                  <option value="true">Actif</option>
                  <option value="false">Inactif</option>
                </select>
              </div>

              <div className="flex gap-3 mt-2">
                <button type="button"
                  onClick={() => {
                    setModalModifier(false)
                    setErreur('')
                  }}
                  className="btn-secondary flex-1 h-11">
                  Annuler
                </button>
                <button type="submit"
                  className="btn-primary flex-1 h-11 flex items-center
                             justify-center gap-2">
                  <FiSave />
                  Sauvegarder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ MODAL VOIR DÉTAILS ═══ */}
      {modalVoir && membreSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50
                        flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg
                          max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between p-6
                            border-b border-dark-100">
              <h3 className="text-dark-800 text-xl font-bold">
                Détails du membre
              </h3>
              <button
                onClick={() => setModalVoir(false)}
                className="w-8 h-8 bg-dark-50 rounded-lg flex items-center
                           justify-center text-dark-400 hover:text-dark-800">
                <FiX />
              </button>
            </div>

            <div className="p-6">
              {/* Avatar + nom */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-400
                                to-primary-600 rounded-full flex items-center
                                justify-center text-white text-xl font-bold">
                  {membreSelectionne.membre?.nom?.[0]}
                  {membreSelectionne.membre?.prenom?.[0]}
                </div>
                <div>
                  <h4 className="text-dark-800 text-lg font-bold">
                    {membreSelectionne.membre?.nom}{' '}
                    {membreSelectionne.membre?.prenom}
                  </h4>
                  <p className="text-dark-400 text-sm">
                    {membreSelectionne.membre?.email}
                  </p>
                  <div className="flex gap-2 mt-1">
                    {membreSelectionne.membre?.actif
                      ? <span className="badge-success">● Actif</span>
                      : <span className="badge-danger">● Inactif</span>
                    }
                  </div>
                </div>
              </div>

              {/* Infos */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { label: 'Téléphone', value: membreSelectionne.membre?.telephone || '—' },
                  { label: 'Date de naissance', value: membreSelectionne.membre?.date_naissance ? new Date(membreSelectionne.membre.date_naissance).toLocaleDateString('fr-FR') : '—' },
                  { label: 'Sexe', value: membreSelectionne.membre?.sexe || '—' },
                  { label: 'Adresse', value: membreSelectionne.membre?.adresse || '—' },
                  { label: 'Inscrit le', value: membreSelectionne.membre?.created_at ? new Date(membreSelectionne.membre.created_at).toLocaleDateString('fr-FR') : '—' },
                ].map((item, i) => (
                  <div key={i} className="bg-dark-50 rounded-lg p-3">
                    <p className="text-dark-400 text-xs mb-1">{item.label}</p>
                    <p className="text-dark-800 text-sm font-semibold">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Abonnements */}
              {membreSelectionne.abonnements?.length > 0 && (
                <div className="mb-4">
                  <h5 className="text-dark-800 text-sm font-bold mb-3">
                    Abonnements
                  </h5>
                  <div className="flex flex-col gap-2">
                    {membreSelectionne.abonnements.map((abo, i) => (
                      <div key={i}
                        className="bg-dark-50 rounded-lg p-3 flex
                                   items-center justify-between">
                        <div>
                          <p className="text-dark-800 text-sm font-semibold">
                            {abo.plan_nom}
                          </p>
                          <p className="text-dark-400 text-xs">
                            {new Date(abo.date_debut).toLocaleDateString('fr-FR')} →{' '}
                            {new Date(abo.date_fin).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <span className={
                          abo.statut === 'actif' ? 'badge-success' : 'badge-danger'
                        }>
                          {abo.statut}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setModalVoir(false)
                    ouvrirModifier(membreSelectionne.membre)
                  }}
                  className="btn-primary flex-1 h-10 text-sm
                             flex items-center justify-center gap-2">
                  <FiEdit /> Modifier
                </button>
                <button
                  onClick={() => setModalVoir(false)}
                  className="btn-secondary flex-1 h-10 text-sm">
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}