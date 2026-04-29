import { useState, useEffect } from 'react'
import AdminLayout from '../../components/admin/AdminLayout'
import { abonnementsService } from '../../services/api'
import {
  FiDollarSign, FiSearch, FiDownload,
  FiEye, FiTrendingUp
} from 'react-icons/fi'

export default function AdminPaiements() {
  const [paiements, setPaiements] = useState([])
  const [stats, setStats] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')

  useEffect(() => {
    chargerPaiements()
  }, [])

  const chargerPaiements = async () => {
    try {
      setChargement(true)
      const response = await abonnementsService.listerPaiements()
      setPaiements(response.data.paiements)
      setStats(response.data.stats)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setChargement(false)
    }
  }

  const paiementsFiltres = paiements.filter(p =>
    `${p.nom} ${p.prenom} ${p.email}`.toLowerCase()
      .includes(recherche.toLowerCase())
  )

  const badgeStatut = (statut) => {
    switch (statut) {
      case 'complete': return <span className="badge-success">Payé</span>
      case 'en_attente': return <span className="badge-warning">En attente</span>
      case 'echoue': return <span className="badge-danger">Échoué</span>
      case 'rembourse': return <span className="badge-primary">Remboursé</span>
      default: return null
    }
  }

  const methodePaiement = (methode) => {
    const methodes = {
      'especes': '💵 Espèces',
      'carte': '💳 Carte',
      'virement': '🏦 Virement',
      'mobile_money': '📱 Mobile Money',
    }
    return methodes[methode] || methode
  }

  return (
    <AdminLayout titre="Paiements">
      <div className="flex flex-col gap-6">

        {/* ─── STATS ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            {
              label: 'Revenus du mois',
              valeur: `${parseInt(stats?.total_mois || 0).toLocaleString()} Ar`,
              couleur: 'bg-secondary-50 text-secondary-500',
              icon: <FiDollarSign />
            },
            {
              label: 'Transactions ce mois',
              valeur: stats?.nombre_paiements || 0,
              couleur: 'bg-primary-50 text-primary-500',
              icon: <FiTrendingUp />
            },
            {
              label: 'Paiements complets',
              valeur: paiements.filter(p => p.statut === 'complete').length,
              couleur: 'bg-secondary-50 text-secondary-500',
              icon: <FiDollarSign />
            },
            {
              label: 'En attente',
              valeur: paiements.filter(p => p.statut === 'en_attente').length,
              couleur: 'bg-amber-50 text-amber-500',
              icon: <FiDollarSign />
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

        {/* ─── TABLE PAIEMENTS ────────────────────────── */}
        <div className="card">
          <div className="p-5 border-b border-dark-100">
            <div className="flex flex-col sm:flex-row sm:items-center
                            justify-between gap-4">
              <div>
                <h3 className="text-dark-800 text-lg font-bold">
                  Historique des paiements
                </h3>
                <p className="text-dark-400 text-sm">
                  {paiementsFiltres.length} transactions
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
                    onChange={(e) => setRecherche(e.target.value)}
                    className="pl-9 pr-4 h-9 bg-dark-50 border border-dark-100
                               rounded-lg text-sm focus:outline-none
                               focus:border-primary-500 w-48"
                  />
                </div>
                <button className="btn-secondary h-9 px-4 text-sm 
                                   flex items-center gap-2">
                  <FiDownload />
                  Exporter
                </button>
              </div>
            </div>
          </div>

          {chargement ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-500
                              border-t-transparent rounded-full animate-spin" />
            </div>
          ) : paiementsFiltres.length === 0 ? (
            <div className="flex flex-col items-center justify-center 
                            py-16 text-dark-200">
              <FiDollarSign className="text-4xl mb-3" />
              <p className="text-base font-medium">Aucun paiement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-dark-50 border-b border-dark-100">
                    {['Référence', 'Membre', 'Plan', 'Montant',
                      'Méthode', 'Date', 'Statut', 'Action'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left 
                                             text-dark-400 text-xs font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paiementsFiltres.map((p, i) => (
                    <tr key={i}
                      className="border-b border-dark-100 hover:bg-dark-50">
                      <td className="px-4 py-3">
                        <span className="text-dark-400 text-xs font-mono">
                          #PAY{String(p.id).padStart(3, '0')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary-400
                                          to-primary-600 rounded-full flex items-center
                                          justify-center text-white text-xs font-bold">
                            {p.nom?.[0]}{p.prenom?.[0]}
                          </div>
                          <div>
                            <p className="text-dark-800 text-sm font-semibold">
                              {p.nom} {p.prenom}
                            </p>
                            <p className="text-dark-400 text-xs">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge-primary">{p.plan_nom}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-dark-800 text-sm font-bold">
                          {parseInt(p.montant).toLocaleString()} Ar
                        </span>
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {methodePaiement(p.methode_paiement)}
                      </td>
                      <td className="px-4 py-3 text-dark-400 text-sm">
                        {new Date(p.date_paiement).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3">
                        {badgeStatut(p.statut)}
                      </td>
                      <td className="px-4 py-3">
                        <button className="w-8 h-8 bg-dark-50 border border-dark-100
                                           rounded-lg flex items-center justify-center
                                           text-dark-400 hover:text-primary-500
                                           transition-all">
                          <FiEye className="text-sm" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}