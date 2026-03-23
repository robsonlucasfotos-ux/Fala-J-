// Catálogo de exercícios — filtra por tipo e nível da criança
// GET /api/exercises?type=SPEECH&level=2
// Retorna exercícios adequados para a criança com base no seu nível atual
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.use(auth);

// ── LISTAR EXERCÍCIOS DO CATÁLOGO ─────────────────────────
// GET /api/exercises
// Query params opcionais:
//   type  → SPEECH | ALPHABET | COGNITIVE
//   level → número inteiro (nível da criança)
//   limit → quantos trazer (padrão: 10)
router.get('/', async (req, res) => {
  try {
    const { type, level, limit = '10' } = req.query;

    // Monta o filtro dinamicamente
    const where = {};

    // Filtra pelo tipo de exercício (SPEECH, ALPHABET, COGNITIVE)
    if (type && ['SPEECH', 'ALPHABET', 'COGNITIVE'].includes(type)) {
      where.type = type;
    }

    // Filtra por exercícios compatíveis com o nível da criança
    if (level) {
      const lvl = parseInt(level, 10);
      if (!isNaN(lvl)) {
        where.minLevel = { lte: lvl }; // exercício começa antes ou no nível atual
        where.maxLevel = { gte: lvl }; // exercício ainda se aplica ao nível atual
      }
    }

    const exercises = await prisma.exercise.findMany({
      where,
      take: Math.min(parseInt(limit, 10) || 10, 50), // máximo 50 por vez
      orderBy: [
        { minLevel: 'asc' }, // mais fáceis primeiro
        { type: 'asc' }
      ],
      select: {
        id:          true,
        type:        true,
        title:       true,
        description: true,
        minLevel:    true,
        maxLevel:    true,
        xpReward:    true,
        audioPrompt: true,
        imageUrl:    true,
      }
    });

    res.json({
      total: exercises.length,
      exercises
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar exercícios.' });
  }
});

// ── BUSCAR EXERCÍCIO ESPECÍFICO ───────────────────────────
// GET /api/exercises/:id
router.get('/:id', async (req, res) => {
  try {
    const exercise = await prisma.exercise.findUnique({
      where: { id: req.params.id }
    });

    if (!exercise) {
      return res.status(404).json({ error: 'Exercício não encontrado.' });
    }

    res.json(exercise);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar exercício.' });
  }
});

// ── SEED INICIAL DE EXERCÍCIOS (uso interno/dev) ──────────
// POST /api/exercises/seed
// Popula o banco com exercícios de exemplo para começar a testar
router.post('/seed', async (req, res) => {
  try {
    // Verifica se já existem exercícios para não duplicar
    const count = await prisma.exercise.count();
    if (count > 0) {
      return res.json({ message: `Já existem ${count} exercícios. Seed ignorado.` });
    }

    const exerciciosSeed = [
      // ── FALA (SPEECH) ──
      { type: 'SPEECH', title: 'Bola', description: 'Fale a palavra: BOLA', minLevel: 1, maxLevel: 3, xpReward: 20 },
      { type: 'SPEECH', title: 'Casa', description: 'Fale a palavra: CASA', minLevel: 1, maxLevel: 3, xpReward: 20 },
      { type: 'SPEECH', title: 'Gato', description: 'Fale a palavra: GATO', minLevel: 1, maxLevel: 3, xpReward: 20 },
      { type: 'SPEECH', title: 'Pato', description: 'Fale a palavra: PATO', minLevel: 2, maxLevel: 5, xpReward: 20 },
      { type: 'SPEECH', title: 'Carro', description: 'Fale a palavra: CARRO', minLevel: 2, maxLevel: 5, xpReward: 20 },
      { type: 'SPEECH', title: 'Borboleta', description: 'Fale a palavra: BORBOLETA', minLevel: 4, maxLevel: 8, xpReward: 30 },
      { type: 'SPEECH', title: 'Chocolate', description: 'Fale a frase: EU QUERO CHOCOLATE', minLevel: 5, maxLevel: 10, xpReward: 30 },

      // ── ALFABETIZAÇÃO (ALPHABET) ──
      { type: 'ALPHABET', title: 'Letra A', description: 'Identifique a letra A', minLevel: 1, maxLevel: 2, xpReward: 10 },
      { type: 'ALPHABET', title: 'Letra E', description: 'Identifique a letra E', minLevel: 1, maxLevel: 2, xpReward: 10 },
      { type: 'ALPHABET', title: 'Sílaba BO', description: 'Identifique a sílaba BO', minLevel: 2, maxLevel: 4, xpReward: 15 },
      { type: 'ALPHABET', title: 'Sílaba CA', description: 'Identifique a sílaba CA', minLevel: 2, maxLevel: 4, xpReward: 15 },
      { type: 'ALPHABET', title: 'Completar GATO', description: 'Complete: _ATO', minLevel: 3, maxLevel: 6, xpReward: 20 },
      { type: 'ALPHABET', title: 'Completar BOLA', description: 'Complete: _OLA', minLevel: 3, maxLevel: 6, xpReward: 20 },
      { type: 'ALPHABET', title: 'Leitura: A CASA', description: 'Leia: A CASA É GRANDE', minLevel: 5, maxLevel: 10, xpReward: 25 },

      // ── COGNITIVO (COGNITIVE) ──
      { type: 'COGNITIVE', title: 'Sequência de cores', description: 'Repita a sequência de cores', minLevel: 1, maxLevel: 3, xpReward: 10 },
      { type: 'COGNITIVE', title: 'Memória: animais', description: 'Lembre os animais mostrados', minLevel: 2, maxLevel: 5, xpReward: 15 },
      { type: 'COGNITIVE', title: 'Associação: tamanhos', description: 'Associe os objetos pelo tamanho', minLevel: 2, maxLevel: 5, xpReward: 15 },
      { type: 'COGNITIVE', title: 'Sequência numérica', description: 'Continue a sequência: 1, 2, _', minLevel: 3, maxLevel: 7, xpReward: 20 },
      { type: 'COGNITIVE', title: 'Atenção: diferenças', description: 'Encontre os 3 erros na imagem', minLevel: 4, maxLevel: 8, xpReward: 20 },
    ];

    await prisma.exercise.createMany({ data: exerciciosSeed });

    res.status(201).json({
      message: `${exerciciosSeed.length} exercícios criados com sucesso! 🎉`,
      total: exerciciosSeed.length
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar exercícios: ' + err.message });
  }
});

module.exports = router;
