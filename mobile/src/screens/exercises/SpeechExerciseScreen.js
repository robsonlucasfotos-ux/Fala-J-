// Tela de Exercício de Fala — O coração do app para a criança
// A criança vê uma imagem/palavra, grava sua voz, e recebe feedback
// Suporta Modo Inclusivo (Down e TEA) via useInclusiveMode
import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, ActivityIndicator
} from 'react-native';
import { Audio } from 'expo-av';
import { useSelector, useDispatch } from 'react-redux';
import { addXp } from '../../store';
import { speechAPI } from '../../services/api';
import { useInclusiveMode } from '../../hooks/useInclusiveMode';
import InclusiveFeedback from '../../components/InclusiveFeedback';

// Exemplo de exercícios de fala — virá do backend no futuro
const SAMPLE_EXERCISES = [
  { id: 1, word: 'bola',   image: '⚽', hint: 'O que os meninos chutam?' },
  { id: 2, word: 'casa',   image: '🏠', hint: 'Onde a gente mora?' },
  { id: 3, word: 'gato',   image: '🐱', hint: 'Que animal faz miau?' },
  { id: 4, word: 'pato',   image: '🦆', hint: 'Que animal faz quá quá?' },
  { id: 5, word: 'carro',  image: '🚗', hint: 'O que a mamãe dirige?' },
];

export default function SpeechExerciseScreen({ navigation }) {
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState(null);
  const [recording, setRecording] = useState(null);

  const child = useSelector(state => state.child.selected);
  const session = useSelector(state => state.session.current);
  const dispatch = useDispatch();
  // Configurações de UX adaptadas ao diagnóstico da criança
  const { config } = useInclusiveMode();

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const exercise = SAMPLE_EXERCISES[exerciseIndex];

  // ── Animar o botão de gravar — velocidade adaptada ao diagnóstico ──
  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: config.tempoPulso, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: config.tempoPulso, useNativeDriver: true })
      ])
    ).start();
  };

  // ── Iniciar gravação ─────────────────────────────────
  const startRecording = async () => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) return alert('Precisamos de permissão para usar o microfone!');

      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
      setResult(null);
      startPulse();
    } catch (err) {
      console.error('Erro ao gravar:', err);
    }
  };

  // ── Parar gravação e avaliar ─────────────────────────
  const stopAndEvaluate = async () => {
    try {
      setIsRecording(false);
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
      setIsEvaluating(true);

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      // Envia para a IA avaliar
      const response = await speechAPI.evaluate(
        uri,
        exercise.word,
        child?.id,
        session?.id
      );

      const data = response.data;
      setResult(data);

      // Adiciona XP ao estado
      if (data.xpEarned) dispatch(addXp(data.xpEarned));
    } catch (err) {
      setResult({ feedback: 'Ops! Tenta de novo? 😊', success: false, xpEarned: 0 });
    } finally {
      setIsEvaluating(false);
    }
  };

  // ── Próximo exercício ────────────────────────────────
  const nextExercise = () => {
    setResult(null);
    setExerciseIndex(prev =>
      prev < SAMPLE_EXERCISES.length - 1 ? prev + 1 : 0
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Fala comigo! 🗣️</Text>
        <Text style={styles.counter}>{exerciseIndex + 1}/{SAMPLE_EXERCISES.length}</Text>
      </View>

      {/* Card do exercício */}
      <View style={styles.card}>
        <Text style={styles.exerciseEmoji}>{exercise.image}</Text>
        <Text style={styles.hint}>{exercise.hint}</Text>
        <Text style={styles.word}>{exercise.word}</Text>
      </View>

      {/* Área de gravação */}
      {isEvaluating ? (
        <View style={styles.evaluating}>
          <ActivityIndicator size="large" color="#FFD700" />
          <Text style={styles.evaluatingText}>Escutando você... 👂</Text>
        </View>
      ) : result ? (
        // Resultado — usa componente adaptativo ao modo inclusivo
        <InclusiveFeedback
          success={result.success}
          feedback={result.feedback}
          xpEarned={result.xpEarned}
          onNext={nextExercise}
          onRetry={() => setResult(null)}
        />
      ) : (
        // Botão de gravar
        <View style={styles.recordArea}>
          <Text style={styles.instruction}>
            {isRecording ? 'Fale agora! 🎙️' : 'Toque para falar a palavra'}
          </Text>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[
                styles.recordBtn,
                isRecording && styles.recordBtnActive,
                // Botão maior no modo inclusivo
                { width: config.tamanhoBotao, height: config.tamanhoBotao, borderRadius: config.tamanhoBotao / 2 }
              ]}
              onPress={isRecording ? stopAndEvaluate : startRecording}
            >
              <Text style={[styles.recordBtnIcon, { fontSize: config.eModoInclusivo ? 44 : 36 }]}>
                {isRecording ? '⏹️' : '🎙️'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
          {isRecording && <Text style={styles.recordingHint}>Toque para parar</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#1A1A2E', padding: 20 },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30, marginTop: 40 },
  back:           { color: '#888', fontSize: 16 },
  title:          { color: '#fff', fontSize: 18, fontWeight: '700' },
  counter:        { color: '#888', fontSize: 14 },
  card:           { backgroundColor: '#16213E', borderRadius: 24, padding: 32, alignItems: 'center', marginBottom: 40 },
  exerciseEmoji:  { fontSize: 80, marginBottom: 16 },
  hint:           { color: '#aaa', fontSize: 16, marginBottom: 8 },
  word:           { color: '#FFD700', fontSize: 36, fontWeight: '800', letterSpacing: 2 },
  recordArea:     { alignItems: 'center' },
  instruction:    { color: '#ccc', fontSize: 16, marginBottom: 24 },
  recordBtn:      { width: 90, height: 90, borderRadius: 45, backgroundColor: '#0F3460', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFD700' },
  recordBtnActive:{ backgroundColor: '#E94560', borderColor: '#fff' },
  recordBtnIcon:  { fontSize: 36 },
  recordingHint:  { color: '#E94560', marginTop: 16, fontSize: 14 },
  evaluating:     { alignItems: 'center', padding: 32 },
  evaluatingText: { color: '#ccc', marginTop: 16, fontSize: 16 },
  resultBox:      { backgroundColor: '#16213E', borderRadius: 20, padding: 28, alignItems: 'center' },
  resultEmoji:    { fontSize: 56, marginBottom: 12 },
  feedbackText:   { color: '#fff', fontSize: 18, textAlign: 'center', lineHeight: 26, marginBottom: 12 },
  xpText:         { color: '#FFD700', fontSize: 22, fontWeight: '800', marginBottom: 20 },
  nextBtn:        { backgroundColor: '#FFD700', borderRadius: 30, paddingHorizontal: 32, paddingVertical: 14 },
  nextBtnText:    { color: '#1A1A2E', fontSize: 16, fontWeight: '800' },
});
