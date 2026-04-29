const express = require('express');
const router = express.Router();
const { inscription, connexion, obtenirProfil, mettreAJourProfil, changerMotDePasse } = require('../controllers/authController');
const { authentifier } = require('../middleware/auth');

router.post('/inscription', inscription);
router.post('/connexion', connexion);
router.get('/profil', authentifier, obtenirProfil);
router.put('/profil', authentifier, mettreAJourProfil);
router.put('/changer-mot-de-passe', authentifier, changerMotDePasse);

module.exports = router;