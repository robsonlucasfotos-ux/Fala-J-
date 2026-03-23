// Tela de Exercício de Alfabetização — Letras e Sílabas
// A criança vê uma letra ou sílaba, ouve o som e escolhe a opção correta
// Suporta Modo Inclusivo (Down e TEA) via useInclusiveMode
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, ScrollView
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { addXp } from '../../store';
import { useInclusiveMode } from '../../hooks/useInclusiveMode';
import InclusiveFeedback from '../../components/InclusiveFeedback';

// ── Catálogo de exercícios por nível ──────────────────────
// No futuro virá do backend via /api/exercises?type=ALPHABET
const EXERCISES_BY_LEVEL = {
  // Nível 1 — Vogais (crianças de 2-3 anos)
  1: [
    {
      id: 'a1', type: 'identify_letter',
      prompt: 'Qual é a letra A?',
      display: '🍎',
      hint: 'A de Abacaxi!',
      options: ['A', 'B', 'C', 'D'],
      correct: 'A',
      xp: 10,
    },
    {
      id: 'a2', type: 'identify_letter',
      prompt: 'Qual é a letra E?',
      display: '⭐',
      hint: 'E de Estrela!',
      options: ['O', 'E', 'I', 'U'],
      correct: 'E',
      xp: 10,
    },
    {
      id: 'a3', type: 'identify_letter',
      prompt: 'Qual é a letra I?',
      display: '🏝️',
      hint: 'I de Ilha!',
      options: ['A', 'U', 'I', 'O'],
      correct: 'I',
      xp: 10,
    },
    {
      id: 'a4', type: 'identify_letter',
      prompt: 'Qual é a letra O?',
      display: '👁️',
      hint: 'O de Olho!',
      options: ['E', 'A', 'U', 'O'],
      correct: 'O',
      xp: 10,
    },
    {
      id: 'a5', type: 'identify_letter',
      prompt: 'Qual é a letra U?',
      display: '🍇',
      hint: 'U de Uva!',
      options: ['U', 'O', 'I', 'A'],
      correct: 'U',
      xp: 10,
    },
  ],
  // Nível 2 — Sílabas simples (crianças de 3-5 anos)
  2: [
    {
      id: 'b1', type: 'identify_syllable',
      prompt: 'Como começa BOLA?',
      display: '⚽',
      hint: 'BO-LA',
      options: ['BA', 'BO', 'BE', 'BU'],
      correct: 'BO',
      xp: 15,
    },
    {
      id: 'b2', type: 'identify_syllable',
      prompt: 'Como começa CASA?',
      display: '🏠',
      hint: 'CA-SA',
      options: ['CO', 'CU', 'CA', 'CE'],
      correct: 'CA',
      xp: 15,
    },
    {
      id: 'b3', type: 'identify_syllable',
      prompt: 'Como começa DADO?',
      display: '🎲',
      hint: 'DA-DO',
      options: ['DE', 'DI', 'DO', 'DA'],
      correct: 'DA',
      xp: 15,
    },
    {
      id: 'b4', type: 'identify_syllable',
      prompt: 'Como começa FADA?',
      display: '🧚',
      hint: 'FA-DA',
      options: ['FE', 'FI', 'FA', 'FO'],
      correct: 'FA',
      xp: 15,
    },
    {
      id: 'b5', type: 'identify_syllable',
      prompt: 'Como começa GATO?',
      display: '🐱',
      hint: 'GA-TO',
      options: ['GO', 'GA', 'GU', 'GE'],
      correct: 'GA',
      xp: 15,
    },
  ],
  // Nível 3 — Montar palavras (crianças de 5-7 anos)
  3: [
    {
      id: 'c1', type: 'complete_word',
      prompt: 'Complete: _ATO',
      display: '🐱',
      hint: 'Miau! É um bichinho.',
      options: ['G', 'P', 'R', 'M'],
      correct: 'G',
      xp: 20,
    },
    {
      id: 'c2', type: 'complete_word',
      prompt: 'Complete: _OLA',
      display: '⚽',
      hint: 'A gente chuta essa!',
      options: ['M', 'C', 'B', 'T'],
      correct: 'B',
      xp: 20,
    },
    {
      id: 'c3', type: 'complete_word',
      prompt: 'Complete: LU_',
      display: '💡',
      hint: 'Brilha no escuro!',
      options: ['Z', 'S', 'X', 'R'],
      correct: 'Z',
      xp: 20,
    },
    {
      id: 'c4', type: 'complete_word',
      prompt: 'Complete: _EI',
      display: '👑',
      hint: 'Quem usa coroa?',
      options: ['R', 'D', 'L', 'P'],
      correct: 'R',
      xp: 20,
    },
    {
      id: 'c5', type: 'complete_word',
      prompt: 'Complete: SO_',
      display: '☀️',
      hint: 'Brilha no céu de dia!',
      options: ['R', 'L', 'M', 'N'],
      correct: 'L',
      xp: 20,
    },
  ],
};

// ── Mensagens de feedback motivadoras ─────────────────────
const FEEDBACK_CORRECT = [
  'Arrasou! 🌟', 'Perfeito! ⭐', 'Você é demais! 🎉',
  'Isso aí! 💛', 'Incrível! 🏆', 'Mandou bem! 🚀',
];
const FEEDBACK_WRONG = [
  'Quase lá! Tenta de novo? 💪', 'Você consegue! Vamos lá! 😊',
  'Opa! Pensa mais um pouquinho 🤔', 'Tá pertinho! Tenta outra! 🌈',
];

export default function AlphabetExerciseScreen({ navigation }) {
  const child = useSelector(state => state.child.selected);
  const dispatch = useDispatch();

  // Determina o nível do exercício baseado no nível da criança
  const childLevel = child?.level || 1;
  const exerciseLevel = Math.min(childLevel, 3); // máximo 3 por enquanto
  const exercises = EXERCISES_BY_LEVEL[exerciseLevel] || EXERCISES_BY_LEVEL[1];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [totalXp, setTotalXp] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [streak, setStreak] = useState(0);

  // Configurações de UX adaptadas ao diagnóstico da criança
  const { config } = useInclusiveMode();

  // Animações
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;

  const exercise = exercises[currentIndex];

  // Animação de entrada do card — velocidade adaptada ao diagnóstico
  useEffect(() => {
    scaleAnim.setValue(0);
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
    // Exibe dica automaticamente para Down e TEA (reduz ansiedade)
    setShowHint(config.mostrarDica);
  }, [currentIndex]);

  // Quando a criança escolhe uma opção
  const handleAnswer = (option) => {
    if (selectedOption !== null) return; // já respondeu

    setSelectedOption(option);
    const correct = option === exercise.correct;
    setIsCorrect(correct);

    if (correct) {
      // Acertou — anima e soma XP
      setStreak(prev => prev + 1);
      setTotalXp(prev => prev + exercise.xp);
      dispatch(addXp(exercise.xp));
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: 1.2, duration: 150, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    } else {
      // Errou — anima shake
      setStreak(0);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 80, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  };

  // Avança para o próximo exercício
  const handleNext = () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
      setShowHint(false);
      shakeAnim.setValue(0);
    } else {
      // Completou todos os exercícios da rodada
      setCompleted(true);
    }
  };

  // Tentar de novo (quando erra)
  const handleRetry = () => {
    setSelectedOption(null);
    setIsCorrect(null);
    setShowHint(false);
    shakeAnim.setValue(0);
  };

  // Mensagem de feedback aleatória
  const getFeedback = () => {
    if (isCorrect) return FEEDBACK_CORRECT[Math.floor(Math.random() * FEEDBACK_CORRECT.length)];
    return FEEDBACK_WRONG[Math.floor(Math.random() * FEEDBACK_WRONG.length)];
  };

  // ── Tela de conclusão ───────────────────────────────────
  if (completed) {
    return (
      <View style={styles.container}>
        <View style={styles.completedCard}>
          <Text style={styles.completedEmoji}>🏆</Text>
          <Text style={styles.completedTitle}>Parabéns!</Text>
          <Text style={styles.completedText}>
            Você completou todos os exercícios de hoje!
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>+{totalXp}</Text>
              <Text style={styles.statLabel}>XP ganho</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>Nível {exerciseLevel}</Text>
              <Text style={styles.statLabel}>Dificuldade</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.finishButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.finishButtonText}>Voltar ao início 🏠</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Letras e Sílabas 📚</Text>
        <Text style={styles.counter}>{currentIndex + 1}/{exercises.length}</Text>
      </View>

      {/* Indicador de progresso */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, {
          width: `${((currentIndex + (selectedOption !== null ? 1 : 0)) / exercises.length) * 100}%`
        }]} />
      </View>

      {/* Streak de acertos */}
      {streak >= 2 && (
        <View style={styles.streakBanner}>
          <Text style={styles.streakText}>🔥 {streak} acertos seguidos!</Text>
        </View>
      )}

      {/* Card do exercício */}
      <Animated.View style={[
        styles.card,
        {
          transform: [
            { scale: scaleAnim },
            { translateX: shakeAnim },
          ]
        }
      ]}>
        <Text style={styles.exerciseEmoji}>{exercise.display}</Text>
        <Text style={styles.prompt}>{exercise.prompt}</Text>

        {/* Dica */}
        {showHint && (
          <View style={styles.hintBox}>
            <Text style={styles.hintText}>💡 {exercise.hint}</Text>
          </View>
        )}
      </Animated.View>

      {/* Opções de resposta */}
      <View style={styles.optionsGrid}>
        {exercise.options.map((option, index) => {
          let optionStyle = styles.optionBtn;
          let optionTextStyle = [styles.optionText, { fontSize: config.tamanhoTextoOpcao }];

          if (selectedOption !== null) {
            if (option === exercise.correct) {
              optionStyle = [styles.optionBtn, styles.optionCorrect, config.botaoGrande && styles.optionBtnLarge];
            } else if (option === selectedOption && !isCorrect) {
              optionStyle = [styles.optionBtn, styles.optionWrong, config.botaoGrande && styles.optionBtnLarge];
            }
          } else {
            if (config.botaoGrande) optionStyle = [styles.optionBtn, styles.optionBtnLarge];
          }

          return (
            <TouchableOpacity
              key={index}
              style={optionStyle}
              onPress={() => handleAnswer(option)}
              disabled={selectedOption !== null}
              activeOpacity={0.7}
            >
              <Text style={optionTextStyle}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Área de feedback e ações */}
      {selectedOption !== null && (
        // Feedback — usa componente adaptativo ao modo inclusivo
        <InclusiveFeedback
          success={isCorrect}
          feedback={isCorrect
            ? FEEDBACK_CORRECT[Math.floor(Math.random() * FEEDBACK_CORRECT.length)]
            : FEEDBACK_WRONG[Math.floor(Math.random() * FEEDBACK_WRONG.length)]
          }
          xpEarned={isCorrect ? exercise.xp : 0}
          onNext={handleNext}
          onRetry={handleRetry}
        />
      )}

      {/* Botão de dica (antes de responder) */}
      {selectedOption === null && !showHint && (
        <TouchableOpacity
          style={styles.hintButton}
          onPress={() => setShowHint(true)}
        >
          <Text style={styles.hintButtonText}>Precisa de uma dica? 💡</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // ── Layout ──────────────────────────────────────────────
  container:          { flex: 1, backgroundColor: '#1A1A2E', padding: 20 },

  // ── Cabeçalho ───────────────────────────────────────────
  header:             { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, marginTop: 40 },
  back:               { color: '#888', fontSize: 16 },
  title:              { color: '#fff', fontSize: 18, fontWeight: '700' },
  counter:            { color: '#888', fontSize: 14 },

  // ── Barra de progresso ──────────────────────────────────
  progressBar:        { height: 6, backgroundColor: '#16213E', borderRadius: 3, marginBottom: 16 },
  progressFill:       { height: 6, backgroundColor: '#FFD700', borderRadius: 3 },

  // ── Streak banner ───────────────────────────────────────
  streakBanner:       { backgroundColor: '#E94560', borderRadius: 12, padding: 8, alignItems: 'center', marginBottom: 12 },
  streakText:         { color: '#fff', fontWeight: '700', fontSize: 14 },

  // ── Card do exercício ───────────────────────────────────
  card:               { backgroundColor: '#16213E', borderRadius: 24, padding: 32, alignItems: 'center', marginBottom: 28 },
  exerciseEmoji:      { fontSize: 72, marginBottom: 16 },
  prompt:             { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center' },

  // ── Dica ────────────────────────────────────────────────
  hintBox:            { backgroundColor: '#0F3460', borderRadius: 12, padding: 12, marginTop: 16 },
  hintText:           { color: '#FFD700', fontSize: 15, textAlign: 'center' },

  // ── Grid de opções (2x2) ────────────────────────────────
  optionsGrid:        { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  optionBtn:          { width: '47%', backgroundColor: '#16213E', borderRadius: 16, padding: 18, alignItems: 'center', marginBottom: 12, borderWidth: 2, borderColor: '#2A2A4E' },
  optionBtnLarge:     { padding: 24, borderRadius: 20 }, // modo inclusivo: mais espaço para clicar
  optionText:         { color: '#fff', fontSize: 26, fontWeight: '800' },
  optionCorrect:      { backgroundColor: '#0D7A3E', borderColor: '#2ECC71' },
  optionTextCorrect:  { color: '#fff' },
  optionWrong:        { backgroundColor: '#8B0000', borderColor: '#E94560' },
  optionTextWrong:    { color: '#fff' },

  // ── Feedback ────────────────────────────────────────────
  feedbackArea:       { alignItems: 'center', marginBottom: 16 },
  feedbackText:       { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 6 },
  xpGain:             { color: '#FFD700', fontSize: 22, fontWeight: '800', marginBottom: 12 },
  actionButton:       { backgroundColor: '#FFD700', borderRadius: 30, paddingHorizontal: 32, paddingVertical: 14 },
  actionButtonText:   { color: '#1A1A2E', fontSize: 16, fontWeight: '800' },

  // ── Botão de dica ───────────────────────────────────────
  hintButton:         { alignItems: 'center', padding: 12 },
  hintButtonText:     { color: '#888', fontSize: 14 },

  // ── Tela de conclusão ───────────────────────────────────
  completedCard:      { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  completedEmoji:     { fontSize: 80, marginBottom: 16 },
  completedTitle:     { color: '#FFD700', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  completedText:      { color: '#ccc', fontSize: 16, textAlign: 'center', marginBottom: 28 },
  statsRow:           { flexDirection: 'row', gap: 20, marginBottom: 32 },
  statBox:            { backgroundColor: '#16213E', borderRadius: 16, padding: 20, alignItems: 'center', minWidth: 120 },
  statValue:          { color: '#FFD700', fontSize: 22, fontWeight: '800' },
  statLabel:          { color: '#888', fontSize: 12, marginTop: 4 },
  finishButton:       { backgroundColor: '#FFD700', borderRadius: 30, paddingHorizontal: 40, paddingVertical: 16 },
  finishButtonText:   { color: '#1A1A2E', fontSize: 18, fontWeight: '800' },
});
