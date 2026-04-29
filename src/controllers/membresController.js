const db = require('../config/database');
const bcrypt = require('bcryptjs');

const listerMembres = async (req, res) => {
  try {
    const { page = 1, limite = 20, recherche = '', statut = '' } = req.query;
    const offset = (page - 1) * limite;

    let whereClause = `WHERE u.role_id = 3`;
    const params = [];

    if (recherche) {
      whereClause += ` AND (u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ?)`;
      params.push(`%${recherche}%`, `%${recherche}%`, `%${recherche}%`);
    }

    if (statut === 'actif') whereClause += ` AND u.actif = TRUE`;
    if (statut === 'inactif') whereClause += ` AND u.actif = FALSE`;

    const [membres] = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.actif, u.created_at,
              a.statut AS statut_abonnement, p.nom AS plan_abonnement, a.date_fin
       FROM utilisateurs u
       LEFT JOIN abonnements a ON a.utilisateur_id = u.id AND a.statut = 'actif'
       LEFT JOIN plans_abonnement p ON a.plan_id = p.id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limite), parseInt(offset)]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM utilisateurs u ${whereClause}`,
      params
    );

    res.json({
      succes: true,
      membres,
      pagination: { page: parseInt(page), limite: parseInt(limite), total, pages: Math.ceil(total / limite) }
    });
  } catch (error) {
    console.error('Erreur lister membres:', error);
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const obtenirMembre = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.date_naissance,
              u.sexe, u.photo_profil, u.adresse, u.actif, u.created_at
       FROM utilisateurs u WHERE u.id = ? AND u.role_id = 3`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ succes: false, message: 'Membre introuvable' });
    }

    const [abonnements] = await db.query(
      `SELECT a.*, p.nom AS plan_nom, p.prix
       FROM abonnements a JOIN plans_abonnement p ON a.plan_id = p.id
       WHERE a.utilisateur_id = ? ORDER BY a.created_at DESC LIMIT 5`,
      [id]
    );

    const [reservations] = await db.query(
      `SELECT r.*, s.date_debut, c.nom AS cours_nom
       FROM reservations r
       JOIN sessions_cours s ON r.session_id = s.id
       JOIN cours c ON s.cours_id = c.id
       WHERE r.utilisateur_id = ? ORDER BY s.date_debut DESC LIMIT 10`,
      [id]
    );

    res.json({ succes: true, membre: rows[0], abonnements, reservations });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const creerMembre = async (req, res) => {
  try {
    const { nom, prenom, email, mot_de_passe, telephone, date_naissance, sexe, adresse } = req.body;

    const [existant] = await db.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existant.length > 0) {
      return res.status(409).json({ succes: false, message: 'Email déjà utilisé' });
    }

    const hash = await bcrypt.hash(mot_de_passe || 'GymPass123!', 12);

    const [result] = await db.query(
      `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, telephone, date_naissance, sexe, adresse, role_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 3)`,
      [nom, prenom, email, hash, telephone, date_naissance, sexe, adresse]
    );

    res.status(201).json({ succes: true, message: 'Membre créé avec succès', id: result.insertId });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur création membre' });
  }
};

const modifierMembre = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, prenom, telephone, date_naissance, sexe, adresse, actif } = req.body;

    await db.query(
      `UPDATE utilisateurs SET nom=?, prenom=?, telephone=?, date_naissance=?, sexe=?, adresse=?, actif=?
       WHERE id = ? AND role_id = 3`,
      [nom, prenom, telephone, date_naissance, sexe, adresse, actif, id]
    );

    res.json({ succes: true, message: 'Membre mis à jour' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur mise à jour membre' });
  }
};

const desactiverMembre = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE utilisateurs SET actif = FALSE WHERE id = ? AND role_id = 3', [id]);
    res.json({ succes: true, message: 'Membre désactivé' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur désactivation membre' });
  }
};

module.exports = { listerMembres, obtenirMembre, creerMembre, modifierMembre, desactiverMembre };