// Rotas de sessões de uso
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
// Importa o algoritmo adaptativo de nível
const { avaliarEAjustarNivel } = require('../services/adaptiveLevel');

router.use(auth);

// ── INICIAR SESSÃO ───────────────────────────────────────
// POST /api/sessions/start
// Body: { childId }
router.post('/start', async (req, res) => {
  try {
    const { childId } = req.body;

    // Verifica se a criança pertence à família
    const child = await prisma.child.findFirst({
      where: { id: childId, familyId: req.user.id }
    });
    if (!child) return res.status(404).json({ error: 'Perfil não encontrado.' });

    // Atualiza streak: verifica se usou ontem
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const lastSession = await prisma.session.findFirst({
      where: { childId },
      orderBy: { startedAt: 'desc' }
    });

    let streak = child.streak;
    if (lastSession) {
      const lastDate = new Date(lastSession.startedAt).toDateString();
      const yesterdayStr = yesterday.toDateString();
      const todayStr = new Date().toDateString();
      if (lastDate === yesterdayStr) streak += 1;       // usou ontem: mantém streak
      else if (lastDate !== todayStr) streak = 1;        // não usou ontem: reseta
    } else {
      streak = 1; // primeira sessão
    }

    await prisma.child.update({ where: { id: childId }, data: { streak } });

    const session = await prisma.session.create({
      data: { childId, familyId: req.user.id }
    });

    res.status(201).json({ session, streak });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao iniciar sessão.' });
  }
});

// ── ENCERRAR SESSÃO ──────────────────────────────────────
// POST /api/sessions/:id/end
router.post('/:id/end', async (req, res) => {
  try {
    const session = await prisma.session.findFirst({
      where: { id: req.params.id, familyId: req.user.id },
      include: { exercises: true }
    });
    if (!session) return res.status(404).json({ error: 'Sessão não encontrada.' });

    const endedAt = new Date();
    const durationMin = Math.round((endedAt - session.startedAt) / 60000);
    const xpEarned = session.exercises.reduce((sum, e) => sum + Math.round(e.score * 20), 0);

    const updated = await prisma.session.update({
      where: { id: req.params.id },
      data: { endedAt, durationMin, xpEarned }
    });

    // Avalia e ajusta o nível da criança com base nas últimas 5 sessões
    const nivelResult = await avaliarEAjustarNivel(session.childId);

    res.json({
      session: updated,
      nivelAjuste: nivelResult // informa o app se a criança subiu/desceu de nível
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao encerrar sessão.' });
  }
});

module.exports = router;
