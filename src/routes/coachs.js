const express = require('express');
const router = express.Router();
const { listerCoachs, obtenirCoach, creerCoach, modifierCoach, donnerAvis } = require('../controllers/coachsController');
const { authentifier, autoriser } = require('../middleware/auth');

// Lecture publique
router.get('/',    listerCoachs);
router.get('/:id', obtenirCoach);

router.use(authentifier);

router.post('/',         autoriser('admin'), creerCoach);
router.put('/:id',       autoriser('admin', 'coach'), modifierCoach);
router.post('/:id/avis', autoriser('membre'), donnerAvis);

module.exports = router;