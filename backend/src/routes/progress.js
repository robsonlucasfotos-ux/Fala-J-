// Relatório de progresso semanal para os pais
// Linguagem simples, sem jargão técnico
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.use(auth);

// ── RELATÓRIO SEMANAL ────────────────────────────────────
// GET /api/progress/:childId/weekly
router.get('/:childId/weekly', async (req, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: { id: req.params.childId, familyId: req.user.id }
    });
    if (!child) return res.status(404).json({ error: 'Perfil não encontrado.' });

    // Busca as 4 últimas semanas de progresso
    const progress = await prisma.progress.findMany({
      where: { childId: child.id },
      orderBy: { weekStart: 'desc' },
      take: 4
    });

    // Monta relatório em linguagem para os pais
    const report = progress.map(week => ({
      weekStart: week.weekStart,
      sessions: week.sessionsQty,
      minutesUsed: week.totalMinutes,
      xpEarned: week.xpEarned,
      // Converte scores técnicos em mensagens simples para os pais
      highlights: buildHighlights(week),
      scores: {
        speech: week.speechScore,
        alphabet: week.alphaScore,
        cognitive: week.cogScore
      }
    }));

    res.json({ child: { id: child.id, name: child.name, level: child.level, streak: child.streak, totalXp: child.totalXp }, report });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar progresso.' });
  }
});

// ── Converte scores em mensagens humanas para os pais ────
function buildHighlights(week) {
  const highlights = [];

  if (week.sessionsQty >= 5) highlights.push(`${child.name} usou o app ${week.sessionsQty} dias essa semana. Ótima consistência! 🔥`);
  if (week.speechScore >= 0.8) highlights.push('Excelente evolução na pronúncia essa semana! 🗣️');
  else if (week.speechScore >= 0.5) highlights.push('Progredindo bem na fala. Continue praticando! 👍');
  if (week.alphaScore >= 0.8) highlights.push('Reconhecendo letras e sílabas muito bem! 📚');
  if (week.totalMinutes >= 30) highlights.push(`${week.totalMinutes} minutos de aprendizado essa semana. Incrível! ⏱️`);

  if (highlights.length === 0) highlights.push('Continue assim! Cada dia praticando é um avanço. 💪');

  return highlights;
}

module.exports = router;
