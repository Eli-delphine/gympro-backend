const db = require('../config/database');

const listerCours = async (req, res) => {
  try {
    const { categorie, niveau, coach_id } = req.query;

    let where = 'WHERE c.actif = TRUE';
    const params = [];

    if (categorie) { where += ' AND cat.id = ?'; params.push(categorie); }
    if (niveau)    { where += ' AND c.niveau = ?'; params.push(niveau); }
    if (coach_id)  { where += ' AND co.utilisateur_id = ?'; params.push(coach_id); }

    const [cours] = await db.query(
      `SELECT c.id, c.nom, c.description, c.niveau, c.duree_minutes, c.capacite_max, c.image,
              cat.nom AS categorie, cat.couleur,
              u.nom AS coach_nom, u.prenom AS coach_prenom, u.photo_profil AS coach_photo,
              co.id AS coach_id, co.note_moyenne
       FROM cours c
       JOIN categories_cours cat ON c.categorie_id = cat.id
       JOIN coachs co ON c.coach_id = co.id
       JOIN utilisateurs u ON co.utilisateur_id = u.id
       ${where}
       ORDER BY c.nom`,
      params
    );

    const [categories] = await db.query('SELECT * FROM categories_cours ORDER BY nom');
    res.json({ succes: true, cours, categories });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const obtenirPlanning = async (req, res) => {
  try {
    const { date_debut, date_fin, cours_id } = req.query;

    const debut = date_debut || new Date().toISOString().split('T')[0];
    const fin = date_fin || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    let where = `WHERE s.date_debut BETWEEN ? AND ? AND s.statut != 'annule'`;
    const params = [debut, fin + ' 23:59:59'];

    if (cours_id) { where += ' AND s.cours_id = ?'; params.push(cours_id); }

    const [sessions] = await db.query(
      `SELECT s.id, s.date_debut, s.date_fin, s.salle, s.places_disponibles, s.statut,
              c.nom AS cours_nom, c.duree_minutes, c.niveau,
              cat.nom AS categorie, cat.couleur,
              u.nom AS coach_nom, u.prenom AS coach_prenom,
              (SELECT COUNT(*) FROM reservations r WHERE r.session_id = s.id AND r.statut = 'confirmee') AS inscrits
       FROM sessions_cours s
       JOIN cours c ON s.cours_id = c.id
       JOIN categories_cours cat ON c.categorie_id = cat.id
       JOIN coachs co ON c.coach_id = co.id
       JOIN utilisateurs u ON co.utilisateur_id = u.id
       ${where}
       ORDER BY s.date_debut`,
      params
    );

    res.json({ succes: true, sessions });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const creerSession = async (req, res) => {
  try {
    const { cours_id, date_debut, salle } = req.body;

    const [cours] = await db.query(
      'SELECT duree_minutes, capacite_max FROM cours WHERE id = ?', [cours_id]
    );
    if (cours.length === 0) {
      return res.status(404).json({ succes: false, message: 'Cours introuvable' });
    }

    const debut = new Date(date_debut);
    const fin = new Date(debut.getTime() + cours[0].duree_minutes * 60000);

    const [result] = await db.query(
      `INSERT INTO sessions_cours (cours_id, date_debut, date_fin, salle, places_disponibles)
       VALUES (?, ?, ?, ?, ?)`,
      [cours_id, debut, fin, salle, cours[0].capacite_max]
    );

    res.status(201).json({ succes: true, message: 'Session créée', session_id: result.insertId });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur création session' });
  }
};

const reserverSession = async (req, res) => {
  try {
    const { id: session_id } = req.params;
    const utilisateur_id = req.utilisateur.id;

    const [sessions] = await db.query(
      `SELECT s.*, c.nom AS cours_nom FROM sessions_cours s
       JOIN cours c ON s.cours_id = c.id
       WHERE s.id = ? AND s.statut = 'planifie' AND s.date_debut > NOW()`,
      [session_id]
    );

    if (sessions.length === 0) {
      return res.status(404).json({ succes: false, message: 'Session introuvable ou passée' });
    }

    const session = sessions[0];

    const [[{ inscrits }]] = await db.query(
      `SELECT COUNT(*) AS inscrits FROM reservations WHERE session_id = ? AND statut = 'confirmee'`,
      [session_id]
    );

    if (inscrits >= session.places_disponibles) {
      await db.query(
        `INSERT INTO reservations (session_id, utilisateur_id, statut) VALUES (?, ?, 'liste_attente')
         ON DUPLICATE KEY UPDATE statut = 'liste_attente'`,
        [session_id, utilisateur_id]
      );
      return res.status(200).json({ succes: true, message: 'Ajouté à la liste d\'attente', statut: 'liste_attente' });
    }

    const [existante] = await db.query(
      'SELECT id FROM reservations WHERE session_id = ? AND utilisateur_id = ?',
      [session_id, utilisateur_id]
    );

    if (existante.length > 0) {
      return res.status(409).json({ succes: false, message: 'Vous avez déjà réservé cette session' });
    }

    await db.query(
      `INSERT INTO reservations (session_id, utilisateur_id, statut) VALUES (?, ?, 'confirmee')`,
      [session_id, utilisateur_id]
    );

    res.status(201).json({ succes: true, message: `Réservation confirmée pour "${session.cours_nom}"` });
  } catch (error) {
    console.error('Erreur réservation:', error);
    res.status(500).json({ succes: false, message: 'Erreur réservation' });
  }
};

const annulerReservation = async (req, res) => {
  try {
    const { id: session_id } = req.params;
    const utilisateur_id = req.utilisateur.id;

    const [reservation] = await db.query(
      `SELECT r.*, s.date_debut FROM reservations r
       JOIN sessions_cours s ON r.session_id = s.id
       WHERE r.session_id = ? AND r.utilisateur_id = ?`,
      [session_id, utilisateur_id]
    );

    if (reservation.length === 0) {
      return res.status(404).json({ succes: false, message: 'Réservation introuvable' });
    }

    const heuresAvant = (new Date(reservation[0].date_debut) - Date.now()) / 3600000;
    if (heuresAvant < 2) {
      return res.status(400).json({ succes: false, message: 'Annulation impossible moins de 2h avant le cours' });
    }

    await db.query(
      `UPDATE reservations SET statut = 'annulee' WHERE session_id = ? AND utilisateur_id = ?`,
      [session_id, utilisateur_id]
    );

    const [attente] = await db.query(
      `SELECT * FROM reservations WHERE session_id = ? AND statut = 'liste_attente'
       ORDER BY created_at ASC LIMIT 1`,
      [session_id]
    );

    if (attente.length > 0) {
      await db.query(
        `UPDATE reservations SET statut = 'confirmee' WHERE id = ?`,
        [attente[0].id]
      );
    }

    res.json({ succes: true, message: 'Réservation annulée' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur annulation' });
  }
};

const mesReservations = async (req, res) => {
  try {
    const [reservations] = await db.query(
      `SELECT r.id, r.statut, r.date_reservation,
              s.id AS session_id, s.date_debut, s.date_fin, s.salle,
              c.nom AS cours_nom, c.niveau, cat.nom AS categorie, cat.couleur,
              u.nom AS coach_nom, u.prenom AS coach_prenom
       FROM reservations r
       JOIN sessions_cours s ON r.session_id = s.id
       JOIN cours c ON s.cours_id = c.id
       JOIN categories_cours cat ON c.categorie_id = cat.id
       JOIN coachs co ON c.coach_id = co.id
       JOIN utilisateurs u ON co.utilisateur_id = u.id
       WHERE r.utilisateur_id = ?
       ORDER BY s.date_debut DESC`,
      [req.utilisateur.id]
    );

    res.json({ succes: true, reservations });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const listeParticipants = async (req, res) => {
  try {
    const { id } = req.params;

    const [participants] = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.telephone, r.statut, r.date_reservation
       FROM reservations r
       JOIN utilisateurs u ON r.utilisateur_id = u.id
       WHERE r.session_id = ?
       ORDER BY r.statut, r.date_reservation`,
      [id]
    );

    res.json({ succes: true, participants });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const marquerPresence = async (req, res) => {
  try {
    const { id: session_id } = req.params;
    const { utilisateur_id, statut } = req.body;

    await db.query(
      `UPDATE reservations SET statut = ? WHERE session_id = ? AND utilisateur_id = ?`,
      [statut, session_id, utilisateur_id]
    );

    res.json({ succes: true, message: 'Présence mise à jour' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const creerCours = async (req, res) => {
  try {
    const { categorie_id, coach_id, nom, description, capacite_max, duree_minutes, niveau } = req.body;

    const [result] = await db.query(
      `INSERT INTO cours (categorie_id, coach_id, nom, description, capacite_max, duree_minutes, niveau)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [categorie_id, coach_id, nom, description, capacite_max || 20, duree_minutes || 60, niveau || 'tous']
    );

    res.status(201).json({ succes: true, message: 'Cours créé', id: result.insertId });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur création cours' });
  }
};

module.exports = {
  listerCours, obtenirPlanning, creerSession, reserverSession,
  annulerReservation, mesReservations, listeParticipants, marquerPresence, creerCours
};