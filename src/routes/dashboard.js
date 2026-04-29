const express = require('express');
const router = express.Router();
const { obtenirStats } = require('../controllers/dashboardController');
const { authentifier, autoriser } = require('../middleware/auth');

router.get('/', authentifier, autoriser('admin'), obtenirStats);

module.exports = router;