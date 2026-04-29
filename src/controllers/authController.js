const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const genererToken = (utilisateur) => {
  return jwt.sign(
    { id: utilisateur.id, email: utilisateur.email, role_id: utilisateur.role_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const inscription = async (req, res) => {
  try {
    const { nom, prenom, email, mot_de_passe, telephone, date_naissance, sexe } = req.body;

    const [existant] = await db.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existant.length > 0) {
      return res.status(409).json({ succes: false, message: 'Cet email est déjà utilisé' });
    }

    const hash = await bcrypt.hash(mot_de_passe, 12);

    const [result] = await db.query(
      `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, telephone, date_naissance, sexe, role_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, 3)`,
      [nom, prenom, email, hash, telephone || null, date_naissance || null, sexe || null]
    );

    const utilisateur = { id: result.insertId, email, role_id: 3 };
    const token = genererToken(utilisateur);

    res.status(201).json({
      succes: true,
      message: 'Compte créé avec succès',
      token,
      utilisateur: { id: result.insertId, nom, prenom, email }
    });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ succes: false, message: 'Erreur lors de l\'inscription' });
  }
};

const connexion = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;

    const [rows] = await db.query(
      `SELECT u.*, r.nom AS role FROM utilisateurs u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = ? AND u.actif = TRUE`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ succes: false, message: 'Email ou mot de passe incorrect' });
    }

    const utilisateur = rows[0];
    const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!motDePasseValide) {
      return res.status(401).json({ succes: false, message: 'Email ou mot de passe incorrect' });
    }

    await db.query('UPDATE utilisateurs SET derniere_connexion = NOW() WHERE id = ?', [utilisateur.id]);

    const token = genererToken(utilisateur);
    delete utilisateur.mot_de_passe;

    res.json({
      succes: true,
      message: 'Connexion réussie',
      token,
      utilisateur
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ succes: false, message: 'Erreur lors de la connexion' });
  }
};

const obtenirProfil = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.date_naissance,
              u.sexe, u.photo_profil, u.adresse, u.created_at, r.nom AS role
       FROM utilisateurs u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [req.utilisateur.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ succes: false, message: 'Utilisateur introuvable' });
    }

    res.json({ succes: true, utilisateur: rows[0] });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur serveur' });
  }
};

const mettreAJourProfil = async (req, res) => {
  try {
    const { nom, prenom, telephone, date_naissance, sexe, adresse } = req.body;

    await db.query(
      `UPDATE utilisateurs SET nom=?, prenom=?, telephone=?, date_naissance=?, sexe=?, adresse=?
       WHERE id = ?`,
      [nom, prenom, telephone, date_naissance, sexe, adresse, req.utilisateur.id]
    );

    res.json({ succes: true, message: 'Profil mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur mise à jour du profil' });
  }
};

const changerMotDePasse = async (req, res) => {
  try {
    const { ancien_mot_de_passe, nouveau_mot_de_passe } = req.body;

    const [rows] = await db.query('SELECT mot_de_passe FROM utilisateurs WHERE id = ?', [req.utilisateur.id]);
    const valide = await bcrypt.compare(ancien_mot_de_passe, rows[0].mot_de_passe);

    if (!valide) {
      return res.status(400).json({ succes: false, message: 'Ancien mot de passe incorrect' });
    }

    const hash = await bcrypt.hash(nouveau_mot_de_passe, 12);
    await db.query('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', [hash, req.utilisateur.id]);

    res.json({ succes: true, message: 'Mot de passe changé avec succès' });
  } catch (error) {
    res.status(500).json({ succes: false, message: 'Erreur changement mot de passe' });
  }
};

module.exports = { inscription, connexion, obtenirProfil, mettreAJourProfil, changerMotDePasse };