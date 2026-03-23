// Rotas de perfis de crianças
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Todas as rotas exigem login
router.use(auth);

// ── LISTAR FILHOS DA FAMÍLIA ─────────────────────────────
// GET /api/children
router.get('/', async (req, res) => {
  try {
    const children = await prisma.child.findMany({
      where: { familyId: req.user.id },
      orderBy: { createdAt: 'asc' }
    });
    res.json(children);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar perfis.' });
  }
});

// ── CRIAR PERFIL DE CRIANÇA ──────────────────────────────
// POST /api/children
// Body: { name, birthDate, diagnosis? }
router.post('/', async (req, res) => {
  try {
    const { name, birthDate, diagnosis } = req.body;

    if (!name || !birthDate) {
      return res.status(400).json({ error: 'Nome e data de nascimento são obrigatórios.' });
    }

    const child = await prisma.child.create({
      data: {
        familyId: req.user.id,
        name,
        birthDate: new Date(birthDate),
        diagnosis: diagnosis || 'NONE'
      }
    });

    res.status(201).json(child);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar perfil.' });
  }
});

// ── BUSCAR PERFIL ESPECÍFICO ─────────────────────────────
// GET /api/children/:id
router.get('/:id', async (req, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: { id: req.params.id, familyId: req.user.id },
      include: {
        progress: { orderBy: { weekStart: 'desc' }, take: 4 } // últimas 4 semanas
      }
    });

    if (!child) return res.status(404).json({ error: 'Perfil não encontrado.' });

    res.json(child);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar perfil.' });
  }
});

module.exports = router;
