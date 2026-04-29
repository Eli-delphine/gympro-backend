const db = require('../config/database');

const listerPlans = async (req, res) => {
  try {
    const [plans] = await db.query(
      'SELECT * FROM plans_abonnement WHERE actif = TRUE ORDER BY prix ASC'
    );
    res.json({ succes: true, plans });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const listerAbonnements = async (req, res) => {
  try {
    const { page = 1, limite = 20, statut = '' } = req.query;
    const offset = (page - 1) * limite;

    let whereClause = '';
    const params = [];

    if (req.utilisateur.role === 'membre') {
      whereClause = 'WHERE a.utilisateur_id = ?';
      params.push(req.utilisateur.id);
    } else if (statut) {
      whereClause = `WHERE a.statut = ?`;
      params.push(statut);
    }

    const [abonnements] = await db.query(
      `SELECT a.*, p.nom AS plan_nom, p.prix, p.duree_jours,
              u.nom AS membre_nom, u.prenom AS membre_prenom, u.email AS membre_email
       FROM abonnements a
       JOIN plans_abonnement p ON a.plan_id = p.id
       JOIN utilisateurs u ON a.utilisateur_id = u.id
       ${whereClause}
       ORDER BY a.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limite), parseInt(offset)]
    );

    res.json({ succes: true, abonnements });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const creerAbonnement = async (req, res) => {
  try {
    const { utilisateur_id, plan_id, date_debut, methode_paiement } = req.body;

    const [plans] = await db.query(
      'SELECT * FROM plans_abonnement WHERE id = ? AND actif = TRUE', [plan_id]
    );
    if (plans.length === 0) {
      return res.status(404).json({ succes: false, message: 'Plan introuvable' });
    }

    const plan = plans[0];
    const debut = new Date(date_debut || Date.now());
    const fin = new Date(debut);
    fin.setDate(fin.getDate() + plan.duree_jours);

    await db.query(
      `UPDATE abonnements SET statut = 'suspendu' WHERE utilisateur_id = ? AND statut = 'actif'`,
      [utilisateur_id]
    );

    const [result] = await db.query(
      `INSERT INTO abonnements (utilisateur_id, plan_id, date_debut, date_fin, cours_restants)
       VALUES (?, ?, ?, ?, ?)`,
      [utilisateur_id, plan_id, debut.toISOString().split('T')[0],
       fin.toISOString().split('T')[0], plan.nombre_cours_max]
    );

    await db.query(
      `INSERT INTO paiements (abonnement_id, utilisateur_id, montant, methode_paiement, statut)
       VALUES (?, ?, ?, ?, 'complete')`,
      [result.insertId, utilisateur_id, plan.prix, methode_paiement || 'especes']
    );

    res.status(201).json({
      succes: true,
      message: 'Abonnement créé avec succès',
      abonnement_id: result.insertId,
      date_fin: fin.toISOString().split('T')[0]
    });
  } catch (error) {
    console.error('Erreur création abonnement:', error);
    res.status(500).json({ succes: false, message: 'Erreur création abonnement' });
  }
};

const modifierStatutAbonnement = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    const statutsValides = ['actif', 'expire', 'suspendu', 'annule'];
    if (!statutsValides.includes(statut)) {
      return res.status(400).json({ succes: false, message: 'Statut invalide' });
    }

    await db.query('UPDATE abonnements SET statut = ? WHERE id = ?', [statut, id]);
    res.json({ succes: true, message: 'Statut mis à jour' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const listerPaiements = async (req, res) => {
  try {
    const { page = 1, limite = 20 } = req.query;
    const offset = (page - 1) * limite;

    const [paiements] = await db.query(
      `SELECT p.*, u.nom, u.prenom, u.email, pa.nom AS plan_nom
       FROM paiements p
       JOIN utilisateurs u ON p.utilisateur_id = u.id
       JOIN abonnements a ON p.abonnement_id = a.id
       JOIN plans_abonnement pa ON a.plan_id = pa.id
       ORDER BY p.date_paiement DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limite), parseInt(offset)]
    );

    const [[stats]] = await db.query(
      `SELECT SUM(montant) AS total_mois, COUNT(*) AS nombre_paiements
       FROM paiements WHERE MONTH(date_paiement) = MONTH(NOW()) AND statut = 'complete'`
    );

    res.json({ succes: true, paiements, stats });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const creerPlan = async (req, res) => {
  try {
    const { nom, description, duree_jours, prix, acces_cours, acces_salle, nombre_cours_max } = req.body;

    const [result] = await db.query(
      `INSERT INTO plans_abonnement (nom, description, duree_jours, prix, acces_cours, acces_salle, nombre_cours_max)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nom, description, duree_jours, prix, acces_cours ?? true, acces_salle ?? true, nombre_cours_max || null]
    );

    res.status(201).json({ succes: true, message: 'Plan créé', id: result.insertId });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur création plan' });
  }
};

module.exports = { listerPlans, listerAbonnements, creerAbonnement, modifierStatutAbonnement, listerPaiements, creerPlan };