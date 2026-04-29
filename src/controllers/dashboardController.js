const db = require('../config/database');

const obtenirStats = async (req, res) => {
  try {
    const [[membres]]     = await db.query(`SELECT COUNT(*) AS total FROM utilisateurs WHERE role_id = 3 AND actif = TRUE`);
    const [[nouveaux]]    = await db.query(`SELECT COUNT(*) AS total FROM utilisateurs WHERE role_id = 3 AND MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())`);
    const [[abosActifs]]  = await db.query(`SELECT COUNT(*) AS total FROM abonnements WHERE statut = 'actif' AND date_fin >= CURDATE()`);
    const [[abosBientot]] = await db.query(`SELECT COUNT(*) AS total FROM abonnements WHERE statut = 'actif' AND date_fin BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)`);
    const [[revenus]]     = await db.query(`SELECT COALESCE(SUM(montant), 0) AS total FROM paiements WHERE statut = 'complete' AND MONTH(date_paiement) = MONTH(NOW()) AND YEAR(date_paiement) = YEAR(NOW())`);
    const [[revenusMois]] = await db.query(`SELECT COALESCE(SUM(montant), 0) AS total FROM paiements WHERE statut = 'complete' AND MONTH(date_paiement) = MONTH(DATE_SUB(NOW(), INTERVAL 1 MONTH))`);
    const [[seances]]     = await db.query(`SELECT COUNT(*) AS total FROM sessions_cours WHERE DATE(date_debut) = CURDATE() AND statut != 'annule'`);
    const [[coachs]]      = await db.query(`SELECT COUNT(*) AS total FROM coachs WHERE disponible = TRUE`);
    const [[reservations]]= await db.query(`SELECT COUNT(*) AS total FROM reservations WHERE statut = 'confirmee' AND MONTH(date_reservation) = MONTH(NOW())`);

    const [coursPopulaires] = await db.query(
      `SELECT c.nom, COUNT(r.id) AS nb_reservations, cat.couleur
       FROM reservations r
       JOIN sessions_cours s ON r.session_id = s.id
       JOIN cours c ON s.cours_id = c.id
       JOIN categories_cours cat ON c.categorie_id = cat.id
       WHERE r.statut = 'confirmee'
       GROUP BY c.id ORDER BY nb_reservations DESC LIMIT 5`
    );

    const [revenusMensuels] = await db.query(
      `SELECT DATE_FORMAT(date_paiement, '%Y-%m') AS mois,
              SUM(montant) AS total, COUNT(*) AS nb_paiements
       FROM paiements WHERE statut = 'complete'
       AND date_paiement >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY mois ORDER BY mois`
    );

    const [sessionsDuJour] = await db.query(
      `SELECT s.id, s.date_debut, s.date_fin, s.salle, s.places_disponibles,
              c.nom AS cours_nom, cat.couleur,
              u.nom AS coach_nom, u.prenom AS coach_prenom,
              (SELECT COUNT(*) FROM reservations r WHERE r.session_id = s.id AND r.statut = 'confirmee') AS inscrits
       FROM sessions_cours s
       JOIN cours c ON s.cours_id = c.id
       JOIN categories_cours cat ON c.categorie_id = cat.id
       JOIN coachs co ON c.coach_id = co.id
       JOIN utilisateurs u ON co.utilisateur_id = u.id
       WHERE DATE(s.date_debut) = CURDATE() AND s.statut != 'annule'
       ORDER BY s.date_debut`
    );

    const evolution = revenusMois.total > 0
      ? (((revenus.total - revenusMois.total) / revenusMois.total) * 100).toFixed(1)
      : 100;

    res.json({
      succes: true,
      stats: {
        membres: { total: membres.total, nouveaux_ce_mois: nouveaux.total },
        abonnements: { actifs: abosActifs.total, expirent_bientot: abosBientot.total },
        revenus: { ce_mois: revenus.total, mois_precedent: revenusMois.total, evolution_pct: parseFloat(evolution) },
        seances_aujourd_hui: seances.total,
        coachs_actifs: coachs.total,
        reservations_ce_mois: reservations.total
      },
      cours_populaires: coursPopulaires,
      revenus_mensuels: revenusMensuels,
      sessions_du_jour: sessionsDuJour
    });
  } catch (error) {
    console.error('Erreur dashboard:', error);
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

module.exports = { obtenirStats };