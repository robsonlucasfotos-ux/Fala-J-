// IA de Voz — O coração do FalaJá
// Recebe o áudio da criança, envia para o Whisper (OpenAI),
// avalia a pronúncia e retorna feedback personalizado
const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { OpenAI } = require('openai');
const auth = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Configuração do upload de áudio
const upload = multer({
  dest: process.env.UPLOAD_DIR || './uploads',
  limits: { fileSize: (process.env.MAX_AUDIO_SIZE_MB || 10) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Aceita apenas áudio
    if (file.mimetype.startsWith('audio/')) cb(null, true);
    else cb(new Error('Apenas arquivos de áudio são aceitos.'));
  }
});

router.use(auth);

// ── AVALIAR PRONÚNCIA ────────────────────────────────────
// POST /api/speech/evaluate
// Form-data: { audio: File, targetWord: string, childId: string, sessionId: string }
//
// Fluxo:
// 1. Criança grava falando a palavra/frase
// 2. Whisper transcreve o que ela disse
// 3. Comparamos com a palavra esperada
// 4. Calculamos score e geramos feedback motivador
router.post('/evaluate', upload.single('audio'), async (req, res) => {
  const audioPath = req.file?.path;

  try {
    const { targetWord, childId, sessionId } = req.body;

    if (!req.file || !targetWord || !childId) {
      return res.status(400).json({ error: 'Áudio, palavra-alvo e childId são obrigatórios.' });
    }

    // 1. Transcrever com Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: 'whisper-1',
      language: 'pt',  // Português brasileiro
      response_format: 'text'
    });

    const spokenText = transcription.trim().toLowerCase();
    const target = targetWord.trim().toLowerCase();

    // 2. Calcular score de similaridade (simples por ora, expandir com NLP)
    const score = calculateSimilarity(spokenText, target);

    // 3. Gerar feedback motivador com IA
    const feedback = await generateFeedback(spokenText, target, score);

    // 4. Salvar no banco
    if (sessionId) {
      await prisma.exerciseLog.create({
        data: {
          sessionId,
          childId,
          exerciseId: req.body.exerciseId || 'speech-default',
          score,
          aiFeedback: feedback,
          audioFileUrl: audioPath
        }
      });
    }

    // 5. Atualizar XP da criança baseado no score
    const xpEarned = Math.round(score * 20); // max 20 XP por exercício
    await prisma.child.update({
      where: { id: childId },
      data: { totalXp: { increment: xpEarned } }
    });

    res.json({
      spokenText,      // o que a IA entendeu que a criança falou
      targetWord,      // o que era esperado
      score,           // 0.0 a 1.0
      xpEarned,
      feedback,        // mensagem motivadora para exibir na tela
      success: score >= 0.7 // passou se acertou 70%+
    });

  } catch (err) {
    res.status(500).json({ error: 'Erro ao avaliar pronúncia: ' + err.message });
  } finally {
    // Limpar arquivo temporário
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }
  }
});

// ── FUNÇÃO: Similaridade entre duas strings ──────────────
// Versão simples — o Opus pode expandir para Levenshtein ou fonética
function calculateSimilarity(spoken, target) {
  if (spoken === target) return 1.0;
  if (spoken.includes(target) || target.includes(spoken)) return 0.85;

  // Conta caracteres em comum
  const spokenChars = new Set(spoken.split(''));
  const targetChars = new Set(target.split(''));
  const common = [...spokenChars].filter(c => targetChars.has(c)).length;
  const total = Math.max(spokenChars.size, targetChars.size);

  return common / total;
}

// ── FUNÇÃO: Feedback motivador com GPT ──────────────────
async function generateFeedback(spoken, target, score) {
  // Se o score é alto, feedback simples sem IA (economiza tokens)
  if (score >= 0.9) {
    const celebracoes = [
      'Incrível! Você falou perfeito! 🌟',
      'Que lindo! Você arrasou! ⭐',
      'Parabéns! Você é demais! 🎉'
    ];
    return celebracoes[Math.floor(Math.random() * celebracoes.length)];
  }

  // Para scores menores, IA gera feedback personalizado
  const prompt = `
Você é um fonoaudiólogo simpático que trabalha com crianças de 2 a 10 anos no Brasil.
A criança tentou falar a palavra "${target}" mas disse "${spoken}".
Score de acurácia: ${(score * 100).toFixed(0)}%.

Gere uma mensagem de feedback de 1 a 2 frases curtas, em português simples, 
que seja motivadora e ajude a criança a tentar novamente.
Se o score for abaixo de 0.4, foque em encorajar, não em corrigir.
Se for entre 0.4 e 0.7, dê uma dica gentil de como melhorar.
Não use linguagem técnica. Use emoji. Máximo 30 palavras.
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini', // modelo barato para feedback
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 80
  });

  return response.choices[0].message.content;
}

module.exports = router;
