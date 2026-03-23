// Rotas de autenticação: cadastro e login da família
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ── CADASTRO ─────────────────────────────────────────────
// POST /api/auth/register
// Body: { name, email, password }
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios.' });
    }

    // Verifica se e-mail já existe
    const existing = await prisma.family.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'E-mail já cadastrado.' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 12);

    const family = await prisma.family.create({
      data: { name, email, password: hashedPassword },
      select: { id: true, name: true, email: true, plan: true }
    });

    const token = jwt.sign(
      { id: family.id, email: family.email, plan: family.plan },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({ family, token });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar conta.' });
  }
});

// ── LOGIN ────────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const family = await prisma.family.findUnique({ where: { email } });
    if (!family) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    const validPassword = await bcrypt.compare(password, family.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    const token = jwt.sign(
      { id: family.id, email: family.email, plan: family.plan },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      family: { id: family.id, name: family.name, email: family.email, plan: family.plan },
      token
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao fazer login.' });
  }
});

module.exports = router;
