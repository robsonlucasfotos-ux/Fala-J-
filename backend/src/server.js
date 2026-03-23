// FalaJá — Servidor principal
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { logger } = require('./services/logger');

// Rotas
const authRoutes     = require('./routes/auth');
const childRoutes    = require('./routes/children');
const exerciseRoutes = require('./routes/exercises');
const sessionRoutes  = require('./routes/sessions');
const progressRoutes = require('./routes/progress');
const speechRoutes   = require('./routes/speech');

const app = express();

// ── SEGURANÇA ────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));

// Rate limit global: 100 req/min por IP
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Muitas requisições. Tente em breve.' }
}));

// ── PARSERS ──────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── ROTAS ────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);       // login, cadastro, token
app.use('/api/children',  childRoutes);      // perfis das crianças
app.use('/api/exercises', exerciseRoutes);   // catálogo de exercícios
app.use('/api/sessions',  sessionRoutes);    // sessões de uso
app.use('/api/progress',  progressRoutes);   // relatório semanal para pais
app.use('/api/speech',    speechRoutes);     // IA de voz (Whisper)

// ── HEALTH CHECK ─────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'FalaJá API', version: '1.0.0' });
});

// ── ERRO GLOBAL ──────────────────────────────────────────
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`🚀 FalaJá API rodando na porta ${PORT}`);
});

module.exports = app;
