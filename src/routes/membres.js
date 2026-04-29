const express = require('express');
const router = express.Router();
const { listerMembres, obtenirMembre, creerMembre, modifierMembre, desactiverMembre } = require('../controllers/membresController');
const { authentifier, autoriser } = require('../middleware/auth');

router.use(authentifier);

router.get('/',       autoriser('admin'), listerMembres);
router.get('/:id',    autoriser('admin'), obtenirMembre);
router.post('/',      autoriser('admin'), creerMembre);
router.put('/:id',    autoriser('admin'), modifierMembre);
router.delete('/:id', autoriser('admin'), desactiverMembre);

module.exports = router;