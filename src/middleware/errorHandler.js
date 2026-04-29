const nonTrouve = (req, res) => {
  res.status(404).json({
    succes: false,
    message: `Route introuvable: ${req.method} ${req.originalUrl}`
  });
};

const gestionErreurs = (err, req, res, next) => {
  console.error('❌ Erreur:', err.stack);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ succes: false, message: 'Cette entrée existe déjà' });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ succes: false, message: 'Référence invalide (clé étrangère)' });
  }

  res.status(err.status || 500).json({
    succes: false,
    message: err.message || 'Erreur interne du serveur',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = { nonTrouve, gestionErreurs };