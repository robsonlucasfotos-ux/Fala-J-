// Tela Brincar — hub central de todos os modos de jogo
// A criança escolhe o que quer fazer: Fala, Letras ou Memória
// Segue o padrão visual do HomeScreen.js
import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { startSession } from '../../store';
import { sessionsAPI } from '../../services/api';
import { useInclusiveMode } from '../../hooks/useInclusiveMode';

// ── Catálogo de modos de jogo disponíveis ─────────────────
const MODOS = [
  {
    id:     'speech',
    emoji:  '🗣️',
    titulo: 'Falar palavras',
    desc:   'Fale a palavra e a IA avalia sua pronúncia',
    xp:     '+20 XP',
    cor:    '#0F3460',
    tela:   'SpeechExercise',
    ativo:  true,
  },
  {
    id:     'alphabet',
    emoji:  '📚',
    titulo: 'Letras e sílabas',
    desc:   'Aprenda o alfabeto e as primeiras palavras',
    xp:     '+15 XP',
    cor:    '#0D7A3E',
    tela:   'AlphabetExercise',
    ativo:  true,
  },
  {
    id:     'cognitive',
    emoji:  '🧠',
    titulo: 'Jogos de memória',
    desc:   'Exercícios de atenção e raciocínio',
    xp:     '+10 XP',
    cor:    '#7B2D8B',
    tela:   null, // em breve
    ativo:  false,
  },
];

export default function PlayScreen({ navigation }) {
  const dispatch    = useSelector(state => state.session);
  const child       = useSelector(state => state.child.selected);
  const session     = useSelector(state => state.session.current);
  const reduxDispatch = useDispatch();
  const { config }  = useInclusiveMode();

  // Inicia sessão (se não houver uma ativa) e navega para o exercício
  const handleStartMode = async (modo) => {
    if (!modo.ativo) {
      Alert.alert('Em breve! 🚀', 'Esse modo está chegando na próxima atualização. Fique ligado!');
      return;
    }

    if (!child) {
      Alert.alert('Escolha uma criança 👶', 'Volte ao Início e selecione um perfil para brincar.');
      return;
    }

    try {
      // Só cria nova sessão se não houver uma já ativa
      if (!session) {
        const res = await sessionsAPI.start(child.id);
        reduxDispatch(startSession(res.data.session));
      }
      navigation.navigate(modo.tela);
    } catch (err) {
      Alert.alert('Ops! 😔', 'Não conseguimos iniciar. Verifique a conexão e tente de novo.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Título da tela */}
      <Text style={styles.pageTitle}>Brincar 🎮</Text>

      {/* Criança selecionada */}
      {child ? (
        <View style={styles.childBadge}>
          <Text style={styles.childBadgeEmoji}>
            {child.diagnosis === 'DOWN' ? '🌟' : child.diagnosis === 'TEA' ? '💙' : '🎈'}
          </Text>
          <Text style={styles.childBadgeText}>Jogando como <Text style={styles.childBadgeName}>{child.name}</Text></Text>
        </View>
      ) : (
        <View style={styles.noChildBanner}>
          <Text style={styles.noChildText}>
            ⚠️ Selecione uma criança na aba Início antes de brincar!
          </Text>
        </View>
      )}

      {/* Seção de modos de jogo */}
      <Text style={styles.sectionTitle}>Escolha um modo 🎯</Text>

      {MODOS.map(modo => (
        <TouchableOpacity
          key={modo.id}
          style={[
            styles.modoCard,
            { backgroundColor: modo.cor },
            !modo.ativo && styles.modoCardDisabled,
            // Padding extra no modo inclusivo para facilitar o toque
            config.botaoGrande && styles.modoCardLarge,
          ]}
          onPress={() => handleStartMode(modo)}
          activeOpacity={modo.ativo ? 0.8 : 0.6}
        >
          {/* Emoji grande */}
          <Text style={[styles.modoEmoji, { fontSize: config.botaoGrande ? 48 : 40 }]}>
            {modo.emoji}
          </Text>

          {/* Infos do modo */}
          <View style={styles.modoInfo}>
            <Text style={[styles.modoTitulo, { fontSize: config.tamanhoFonte + 1 }]}>
              {modo.titulo}
            </Text>
            <Text style={styles.modoDesc}>{modo.desc}</Text>
          </View>

          {/* XP ou "Em breve" */}
          <View style={styles.modoRight}>
            {modo.ativo ? (
              <Text style={styles.modoXp}>{modo.xp}</Text>
            ) : (
              <Text style={styles.modoBreveBadge}>Em breve</Text>
            )}
          </View>
        </TouchableOpacity>
      ))}

      {/* Dica motivacional */}
      <View style={styles.dicaBox}>
        <Text style={styles.dicaTexto}>
          💡 Dica: tente praticar pelo menos 10 minutos por dia para ver o progresso crescer!
        </Text>
      </View>

      {/* Sessão ativa */}
      {session && (
        <View style={styles.sessaoAtiva}>
          <Text style={styles.sessaoAtivaText}>🟢 Sessão em andamento</Text>
        </View>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ── Layout ──────────────────────────────────────────────
  container:          { flex: 1, backgroundColor: '#1A1A2E', padding: 20, paddingTop: 50 },

  // ── Título ──────────────────────────────────────────────
  pageTitle:          { color: '#fff', fontSize: 26, fontWeight: '800', marginBottom: 16 },

  // ── Badge da criança selecionada ────────────────────────
  childBadge:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16213E', borderRadius: 14, padding: 12, marginBottom: 24, gap: 10 },
  childBadgeEmoji:    { fontSize: 24 },
  childBadgeText:     { color: '#ccc', fontSize: 14 },
  childBadgeName:     { color: '#FFD700', fontWeight: '800' },

  // ── Banner sem criança ──────────────────────────────────
  noChildBanner:      { backgroundColor: '#16213E', borderRadius: 14, padding: 14, marginBottom: 24, borderLeftWidth: 4, borderLeftColor: '#FFD700' },
  noChildText:        { color: '#ccc', fontSize: 13, lineHeight: 20 },

  // ── Seção ───────────────────────────────────────────────
  sectionTitle:       { color: '#ccc', fontSize: 16, fontWeight: '600', marginBottom: 14 },

  // ── Cards de modo ───────────────────────────────────────
  modoCard:           { borderRadius: 18, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  modoCardDisabled:   { opacity: 0.55 },
  modoCardLarge:      { padding: 26 }, // modo inclusivo
  modoEmoji:          { marginRight: 16 },
  modoInfo:           { flex: 1 },
  modoTitulo:         { color: '#fff', fontSize: 17, fontWeight: '700' },
  modoDesc:           { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 3 },
  modoRight:          { alignItems: 'flex-end' },
  modoXp:             { color: '#FFD700', fontWeight: '800', fontSize: 14 },
  modoBreveBadge:     { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, color: '#fff', fontSize: 11, fontWeight: '600' },

  // ── Dica do dia ─────────────────────────────────────────
  dicaBox:            { backgroundColor: '#16213E', borderRadius: 14, padding: 16, marginTop: 8, borderLeftWidth: 3, borderLeftColor: '#FFD700' },
  dicaTexto:          { color: '#888', fontSize: 13, lineHeight: 20 },

  // ── Indicador de sessão ativa ───────────────────────────
  sessaoAtiva:        { alignItems: 'center', marginTop: 12 },
  sessaoAtivaText:    { color: '#2ECC71', fontSize: 12, fontWeight: '600' },
});
