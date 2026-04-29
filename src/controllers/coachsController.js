const db = require('../config/database');
const bcrypt = require('bcryptjs');

const listerCoachs = async (req, res) => {
  try {
    const [coachs] = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.photo_profil,
              c.id AS coach_id, c.specialites, c.biographie, c.experience_annees,
              c.tarif_horaire, c.disponible, c.note_moyenne
       FROM utilisateurs u
       JOIN coachs c ON c.utilisateur_id = u.id
       WHERE u.actif = TRUE
       ORDER BY c.note_moyenne DESC`
    );
    res.json({ succes: true, coachs });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const obtenirCoach = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.photo_profil,
              c.id AS coach_id, c.specialites, c.biographie, c.certifications,
              c.experience_annees, c.tarif_horaire, c.disponible, c.note_moyenne
       FROM utilisateurs u
       JOIN coachs c ON c.utilisateur_id = u.id
       WHERE u.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ succes: false, message: 'Coach introuvable' });
    }

    const [cours] = await db.query(
      `SELECT c.id, c.nom, c.niveau, cat.nom AS categorie, c.duree_minutes
       FROM cours c
       JOIN coachs co ON c.coach_id = co.id
       JOIN categories_cours cat ON c.categorie_id = cat.id
       WHERE co.utilisateur_id = ? AND c.actif = TRUE`,
      [id]
    );

    const [avis] = await db.query(
      `SELECT a.note, a.commentaire, a.created_at, u.nom, u.prenom
       FROM avis_coachs a JOIN utilisateurs u ON a.membre_id = u.id
       WHERE a.coach_id = ? ORDER BY a.created_at DESC LIMIT 10`,
      [rows[0].coach_id]
    );

    res.json({ succes: true, coach: rows[0], cours, avis });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const creerCoach = async (req, res) => {
  try {
    const { nom, prenom, email, mot_de_passe, telephone, specialites, biographie, certifications, experience_annees, tarif_horaire } = req.body;

    const [existant] = await db.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existant.length > 0) {
      return res.status(409).json({ succes: false, message: 'Email déjà utilisé' });
    }

    const hash = await bcrypt.hash(mot_de_passe || 'CoachPass123!', 12);

    const [userResult] = await db.query(
      `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, telephone, role_id)
       VALUES (?, ?, ?, ?, ?, 2)`,
      [nom, prenom, email, hash, telephone]
    );

    const [coachResult] = await db.query(
      `INSERT INTO coachs (utilisateur_id, specialites, biographie, certifications, experience_annees, tarif_horaire)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userResult.insertId, specialites, biographie, certifications, experience_annees || 0, tarif_horaire || 0]
    );

    res.status(201).json({
      succes: true,
      message: 'Coach créé avec succès',
      utilisateur_id: userResult.insertId,
      coach_id: coachResult.insertId
    });
  } catch (error) {
    console.error('Erreur création coach:', error);
    res.status(500).json({ succes: false, message: 'Erreur création coach' });
  }
};

const modifierCoach = async (req, res) => {
  try {
    const { id } = req.params;
    const { specialites, biographie, certifications, experience_annees, tarif_horaire, disponible } = req.body;

    const [coach] = await db.query('SELECT id FROM coachs WHERE utilisateur_id = ?', [id]);
    if (coach.length === 0) {
      return res.status(404).json({ succes: false, message: 'Coach introuvable' });
    }

    await db.query(
      `UPDATE coachs SET specialites=?, biographie=?, certifications=?,
       experience_annees=?, tarif_horaire=?, disponible=? WHERE utilisateur_id=?`,
      [specialites, biographie, certifications, experience_annees, tarif_horaire, disponible, id]
    );

    res.json({ succes: true, message: 'Coach mis à jour' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur mise à jour coach' });
  }
};

const donnerAvis = async (req, res) => {
  try {
    const { id } = req.params;
    const { note, commentaire } = req.body;

    if (note < 1 || note > 5) {
      return res.status(400).json({ succes: false, message: 'La note doit être entre 1 et 5' });
    }

    await db.query(
      `INSERT INTO avis_coachs (coach_id, membre_id, note, commentaire)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE note = ?, commentaire = ?`,
      [id, req.utilisateur.id, note, commentaire, note, commentaire]
    );

    const [[{ moyenne }]] = await db.query(
      'SELECT AVG(note) AS moyenne FROM avis_coachs WHERE coach_id = ?',
      [id]
    );

    await db.query('UPDATE coachs SET note_moyenne = ? WHERE id = ?', [moyenne, id]);

    res.json({ succes: true, message: 'Avis enregistré', nouvelle_moyenne: moyenne });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur avis' });
  }
};

module.exports = { listerCoachs, obtenirCoach, creerCoach, modifierCoach, donnerAvis };