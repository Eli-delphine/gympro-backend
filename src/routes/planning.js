const express = require('express');
const router = express.Router();
const {
  listerCours, obtenirPlanning, creerSession, reserverSession,
  annulerReservation, mesReservations, listeParticipants, marquerPresence, creerCours
} = require('../controllers/planningController');
const { authentifier, autoriser } = require('../middleware/auth');

// Lecture publique
router.get('/cours', listerCours);
router.get('/',      obtenirPlanning);

router.use(authentifier);

// Cours
router.post('/cours', autoriser('admin'), creerCours);

// Sessions
router.post('/sessions',                   autoriser('admin', 'coach'), creerSession);
router.get('/sessions/:id/participants',   autoriser('admin', 'coach'), listeParticipants);
router.patch('/sessions/:id/presence',     autoriser('admin', 'coach'), marquerPresence);

// Réservations membres
router.get('/mes-reservations',            autoriser('membre'), mesReservations);
router.post('/sessions/:id/reserver',      autoriser('membre'), reserverSession);
router.delete('/sessions/:id/reserver',    autoriser('membre'), annulerReservation);

module.exports = router;