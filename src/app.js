require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes        = require('./routes/auth');
const membresRoutes     = require('./routes/membres');
const abonnementsRoutes = require('./routes/abonnements');
const coachsRoutes      = require('./routes/coachs');
const planningRoutes    = require('./routes/planning');
const dashboardRoutes   = require('./routes/dashboard');
const { nonTrouve, gestionErreurs } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globaux
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api/auth',        authRoutes);
app.use('/api/membres',     membresRoutes);
app.use('/api/abonnements', abonnementsRoutes);
app.use('/api/coachs',      coachsRoutes);
app.use('/api/planning',    planningRoutes);
app.use('/api/dashboard',   dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    succes: true,
    message: '🏋️ Gym Management API opérationnelle',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Gestion des erreurs
app.use(nonTrouve);
app.use(gestionErreurs);

// Démarrage
app.listen(PORT, () => {
  console.log(`\n🏋️  Gym Management API`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`✅ Serveur lancé sur le port ${PORT}`);
  console.log(`📡 URL: http://localhost:${PORT}/api`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV || 'development'}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

module.exports = app;