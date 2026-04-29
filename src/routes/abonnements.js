const express = require('express');
const router = express.Router();
const {
  listerPlans, listerAbonnements, creerAbonnement,
  modifierStatutAbonnement, listerPaiements, creerPlan
} = require('../controllers/abonnementsController');
const { authentifier, autoriser } = require('../middleware/auth');

// Plans (lecture publique)
router.get('/plans', listerPlans);
router.post('/plans', authentifier, autoriser('admin'), creerPlan);

router.use(authentifier);

router.get('/',           autoriser('admin', 'membre'), listerAbonnements);
router.post('/',          autoriser('admin'), creerAbonnement);
router.put('/:id/statut', autoriser('admin'), modifierStatutAbonnement);
router.get('/paiements',  autoriser('admin'), listerPaiements);

module.exports = router;