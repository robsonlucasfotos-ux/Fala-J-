// Algoritmo adaptativo de nível — coração da inteligência do FalaJá
// Analisa as últimas sessões da criança e sobe ou desce o nível automaticamente
//
// Regras:
//   score médio >= 0.75 nas últimas 5 sessões → sobe de nível
//   score médio <  0.40 nas últimas 5 sessões → desce de nível (mín. 1)
//   caso contrário → mantém o nível atual
const { PrismaClient } = require('@prisma/client');
const { logger } = require('./logger');
const prisma = new PrismaClient();

// ── Constantes do algoritmo ───────────────────────────────
const SESSIONS_ANALISAR  = 5;   // quantas sessões considerar
const SCORE_SOBE_NIVEL   = 0.75; // acima disso: avança
const SCORE_DESCE_NIVEL  = 0.40; // abaixo disso: recua
const NIVEL_MINIMO       = 1;
const NIVEL_MAXIMO       = 10;

// ── Função principal: avalia e ajusta o nível da criança ──
// Deve ser chamada ao fim de cada sessão (em routes/sessions.js)
async function avaliarEAjustarNivel(childId) {
  try {
    // Busca os logs das últimas N sessões encerradas
    const logs = await prisma.exerciseLog.findMany({
      where:   { childId },
      orderBy: { completedAt: 'desc' },
      take:    SESSIONS_ANALISAR,
      select:  { score: true }
    });

    // Não avalia se a criança não tem sessões suficientes ainda
    if (logs.length < SESSIONS_ANALISAR) {
      logger.info(`[Adaptativo] Criança ${childId}: apenas ${logs.length} sessão(ões). Aguardando ${SESSIONS_ANALISAR}.`);
      return { ajuste: 'aguardando', motivo: 'sessões insuficientes' };
    }

    // Calcula a média dos scores
    const soma = logs.reduce((acc, l) => acc + l.score, 0);
    const media = soma / logs.length;

    // Busca o nível atual da criança
    const child = await prisma.child.findUnique({
      where:  { id: childId },
      select: { id: true, name: true, level: true }
    });

    if (!child) return { ajuste: 'erro', motivo: 'criança não encontrada' };

    const nivelAtual = child.level;
    let novoNivel = nivelAtual;
    let ajuste = 'mantido';

    if (media >= SCORE_SOBE_NIVEL && nivelAtual < NIVEL_MAXIMO) {
      // Desempenho excelente — sobe um nível
      novoNivel = nivelAtual + 1;
      ajuste = 'subiu';
    } else if (media < SCORE_DESCE_NIVEL && nivelAtual > NIVEL_MINIMO) {
      // Está com dificuldade — desce um nível para não frustrar
      novoNivel = nivelAtual - 1;
      ajuste = 'desceu';
    }

    // Só atualiza se houve mudança
    if (novoNivel !== nivelAtual) {
      await prisma.child.update({
        where: { id: childId },
        data:  { level: novoNivel }
      });

      logger.info(
        `[Adaptativo] ${child.name}: nível ${nivelAtual} → ${novoNivel} ` +
        `(média: ${(media * 100).toFixed(0)}%, ajuste: ${ajuste})`
      );
    } else {
      logger.info(
        `[Adaptativo] ${child.name}: nível ${nivelAtual} mantido ` +
        `(média: ${(media * 100).toFixed(0)}%)`
      );
    }

    return {
      ajuste,
      nivelAnterior: nivelAtual,
      nivelNovo:     novoNivel,
      mediaScore:    parseFloat(media.toFixed(2)),
      sessoesAnalisadas: logs.length
    };

  } catch (err) {
    logger.error('[Adaptativo] Erro ao avaliar nível: ' + err.message);
    return { ajuste: 'erro', motivo: err.message };
  }
}

module.exports = { avaliarEAjustarNivel };
