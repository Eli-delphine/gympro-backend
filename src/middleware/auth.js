const jwt = require('jsonwebtoken');
const db = require('../config/database');

const authentifier = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ succes: false, message: 'Token d\'accès requis' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [rows] = await db.query(
      'SELECT id, nom, prenom, email, role_id, actif FROM utilisateurs WHERE id = ?',
      [decoded.id]
    );

    if (rows.length === 0 || !rows[0].actif) {
      return res.status(401).json({ succes: false, message: 'Utilisateur introuvable ou désactivé' });
    }

    req.utilisateur = rows[0];
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ succes: false, message: 'Token expiré' });
    }
    return res.status(401).json({ succes: false, message: 'Token invalide' });
  }
};

const autoriser = (...rolesAutorises) => {
  return async (req, res, next) => {
    try {
      const [roleRows] = await db.query(
        'SELECT nom FROM roles WHERE id = ?',
        [req.utilisateur.role_id]
      );

      if (roleRows.length === 0) {
        return res.status(403).json({ succes: false, message: 'Rôle introuvable' });
      }

      const nomRole = roleRows[0].nom;

      if (!rolesAutorises.includes(nomRole)) {
        return res.status(403).json({
          succes: false,
          message: `Accès refusé. Rôles requis: ${rolesAutorises.join(', ')}`
        });
      }

      req.utilisateur.role = nomRole;
      next();
    } catch (error) {
      return res.status(500).json({ succes: false, message: 'Erreur vérification rôle' });
    }
  };
};

module.exports = { authentifier, autoriser };