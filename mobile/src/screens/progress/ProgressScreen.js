// Tela de Evolução — relatório semanal para os pais
// Mostra o progresso da criança em linguagem simples e acolhedora
// Dados: /api/progress/:childId/weekly
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { useSelector } from 'react-redux';
import { progressAPI } from '../../services/api';

// ── Labels amigáveis para os pais ─────────────────────────
const SCORE_LABELS = {
  speech:    { emoji: '🗣️', label: 'Fala' },
  alphabet:  { emoji: '📚', label: 'Letras' },
  cognitive: { emoji: '🧠', label: 'Raciocínio' },
};

// ── Converte nível de XP em título motivador ──────────────
function getLevelTitle(level) {
  if (level <= 2)  return 'Aprendiz ⭐';
  if (level <= 4)  return 'Explorador 🌟';
  if (level <= 6)  return 'Aventureiro 🚀';
  if (level <= 8)  return 'Campeão 🏆';
  return 'Superestrela 🌠';
}

// ── Formata data da semana para os pais ──────────────────
function formatWeek(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

// ── Componente: Barra de score ────────────────────────────
function ScoreBar({ score, color }) {
  const percent = Math.min(Math.max(score * 100, 0), 100);
  return (
    <View style={scoreBarStyles.track}>
      <View style={[scoreBarStyles.fill, { width: `${percent}%`, backgroundColor: color }]} />
      <Text style={scoreBarStyles.label}>{Math.round(percent)}%</Text>
    </View>
  );
}

const scoreBarStyles = StyleSheet.create({
  track: { flex: 1, height: 12, backgroundColor: '#0F3460', borderRadius: 6, justifyContent: 'center' },
  fill:  { height: 12, borderRadius: 6, position: 'absolute' },
  label: { color: '#fff', fontSize: 10, fontWeight: '700', textAlign: 'right', paddingRight: 6 },
});

// ── Tela principal ────────────────────────────────────────
export default function ProgressScreen() {
  const child = useSelector(state => state.child.selected);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (child?.id) loadProgress();
  }, [child?.id]);

  // Carrega os dados da API
  const loadProgress = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await progressAPI.weekly(child.id);
      setData(res.data);
    } catch (err) {
      setError('Não conseguimos carregar a evolução agora. Tente de novo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ── Estado: sem filho selecionado ─────────────────────
  if (!child) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>👶</Text>
        <Text style={styles.emptyTitle}>Selecione uma criança</Text>
        <Text style={styles.emptyText}>
          Volte ao Início e escolha o perfil da criança para ver a evolução.
        </Text>
      </View>
    );
  }

  // ── Estado: carregando ─────────────────────────────────
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#FFD700" size="large" />
        <Text style={styles.loadingText}>Buscando a evolução de {child.name}... ⏳</Text>
      </View>
    );
  }

  // ── Estado: erro ──────────────────────────────────────
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>😔</Text>
        <Text style={styles.emptyTitle}>Oops!</Text>
        <Text style={styles.emptyText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => loadProgress()}>
          <Text style={styles.retryText}>Tentar de novo</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Estado: sem dados ─────────────────────────────────
  const report = data?.report || [];
  const childInfo = data?.child || child;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadProgress(true)}
          tintColor="#FFD700"
        />
      }
    >
      {/* Título da tela */}
      <Text style={styles.pageTitle}>Evolução 📊</Text>
      <Text style={styles.pageSubtitle}>
        Acompanhe o crescimento de {childInfo.name}
      </Text>

      {/* Card: Resumo do perfil da criança */}
      <View style={styles.profileCard}>
        <View style={styles.profileLeft}>
          <Text style={styles.profileEmoji}>
            {child.diagnosis === 'DOWN' ? '🌟' : child.diagnosis === 'TEA' ? '💙' : '🎈'}
          </Text>
          <View>
            <Text style={styles.profileName}>{childInfo.name}</Text>
            <Text style={styles.profileTitle}>{getLevelTitle(childInfo.level)}</Text>
          </View>
        </View>
        <View style={styles.profileStats}>
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>Nível {childInfo.level}</Text>
            <Text style={styles.profileStatLabel}>Atual</Text>
          </View>
          <View style={styles.profileDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>{childInfo.totalXp}</Text>
            <Text style={styles.profileStatLabel}>XP total</Text>
          </View>
          <View style={styles.profileDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>🔥 {childInfo.streak}</Text>
            <Text style={styles.profileStatLabel}>Dias</Text>
          </View>
        </View>
      </View>

      {/* Sem histórico ainda */}
      {report.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyCardEmoji}>🌱</Text>
          <Text style={styles.emptyCardTitle}>Ainda sem histórico</Text>
          <Text style={styles.emptyCardText}>
            Assim que {childInfo.name} fizer os primeiros exercícios, você vai ver a evolução aqui!
          </Text>
        </View>
      ) : (
        <>
          {/* Última semana em destaque */}
          {report[0] && (
            <>
              <Text style={styles.sectionTitle}>Semana atual 📅</Text>
              <View style={styles.weekCard}>
                {/* Scores das 3 áreas */}
                {Object.entries(SCORE_LABELS).map(([key, { emoji, label }]) => (
                  <View style={styles.scoreRow} key={key}>
                    <View style={styles.scoreLeft}>
                      <Text style={styles.scoreEmoji}>{emoji}</Text>
                      <Text style={styles.scoreLabel}>{label}</Text>
                    </View>
                    <ScoreBar
                      score={report[0].scores[key]}
                      color={
                        key === 'speech'   ? '#0F3460' :
                        key === 'alphabet' ? '#0D7A3E' : '#7B2D8B'
                      }
                    />
                  </View>
                ))}

                {/* Estatísticas da semana */}
                <View style={styles.weekStats}>
                  <View style={styles.weekStat}>
                    <Text style={styles.weekStatValue}>{report[0].sessions}</Text>
                    <Text style={styles.weekStatLabel}>Sessões</Text>
                  </View>
                  <View style={styles.weekStat}>
                    <Text style={styles.weekStatValue}>{report[0].minutesUsed}min</Text>
                    <Text style={styles.weekStatLabel}>Tempo</Text>
                  </View>
                  <View style={styles.weekStat}>
                    <Text style={styles.weekStatValue}>+{report[0].xpEarned}</Text>
                    <Text style={styles.weekStatLabel}>XP</Text>
                  </View>
                </View>

                {/* Destaques em linguagem para os pais */}
                <View style={styles.highlightsBox}>
                  <Text style={styles.highlightsTitle}>O que os nossos especialistas observaram:</Text>
                  {(report[0].highlights || []).map((hl, i) => (
                    <Text key={i} style={styles.highlightItem}>• {hl}</Text>
                  ))}
                </View>
              </View>
            </>
          )}

          {/* Histórico das semanas anteriores */}
          {report.length > 1 && (
            <>
              <Text style={styles.sectionTitle}>Semanas anteriores 📆</Text>
              {report.slice(1).map((week, idx) => (
                <View style={styles.historyCard} key={idx}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.historyDate}>
                      Semana de {formatWeek(week.weekStart)}
                    </Text>
                    <Text style={styles.historyXp}>+{week.xpEarned} XP</Text>
                  </View>
                  <View style={styles.historyScores}>
                    {Object.entries(SCORE_LABELS).map(([key, { emoji }]) => (
                      <View style={styles.historyScore} key={key}>
                        <Text style={styles.historyScoreEmoji}>{emoji}</Text>
                        <Text style={styles.historyScoreValue}>
                          {Math.round((week.scores[key] || 0) * 100)}%
                        </Text>
                      </View>
                    ))}
                    <View style={styles.historyScore}>
                      <Text style={styles.historyScoreEmoji}>📅</Text>
                      <Text style={styles.historyScoreValue}>{week.sessions} sess.</Text>
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}
        </>
      )}

      {/* Espaço no final para o tab bar */}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ── Layout ──────────────────────────────────────────────
  container:          { flex: 1, backgroundColor: '#1A1A2E', padding: 20, paddingTop: 50 },
  center:             { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1A1A2E', padding: 32 },

  // ── Título da tela ──────────────────────────────────────
  pageTitle:          { color: '#fff', fontSize: 26, fontWeight: '800', marginBottom: 4 },
  pageSubtitle:       { color: '#888', fontSize: 14, marginBottom: 24 },

  // ── Card de perfil da criança ───────────────────────────
  profileCard:        { backgroundColor: '#16213E', borderRadius: 20, padding: 20, marginBottom: 24 },
  profileLeft:        { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  profileEmoji:       { fontSize: 36 },
  profileName:        { color: '#fff', fontSize: 18, fontWeight: '800' },
  profileTitle:       { color: '#FFD700', fontSize: 13, marginTop: 2 },
  profileStats:       { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  profileStat:        { alignItems: 'center' },
  profileStatValue:   { color: '#FFD700', fontSize: 16, fontWeight: '800' },
  profileStatLabel:   { color: '#888', fontSize: 11, marginTop: 2 },
  profileDivider:     { width: 1, height: 30, backgroundColor: '#2A2A4E' },

  // ── Título de seção ─────────────────────────────────────
  sectionTitle:       { color: '#ccc', fontSize: 16, fontWeight: '600', marginBottom: 12 },

  // ── Card da semana atual ────────────────────────────────
  weekCard:           { backgroundColor: '#16213E', borderRadius: 20, padding: 20, marginBottom: 24 },
  scoreRow:           { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  scoreLeft:          { flexDirection: 'row', alignItems: 'center', width: 90, gap: 6 },
  scoreEmoji:         { fontSize: 20 },
  scoreLabel:         { color: '#ccc', fontSize: 13, fontWeight: '600' },
  weekStats:          { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: '#2A2A4E', paddingTop: 16, marginTop: 4, marginBottom: 16 },
  weekStat:           { alignItems: 'center' },
  weekStatValue:      { color: '#FFD700', fontSize: 18, fontWeight: '800' },
  weekStatLabel:      { color: '#888', fontSize: 11, marginTop: 2 },

  // ── Destaques ───────────────────────────────────────────
  highlightsBox:      { backgroundColor: '#0F3460', borderRadius: 12, padding: 14 },
  highlightsTitle:    { color: '#ccc', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  highlightItem:      { color: '#fff', fontSize: 14, lineHeight: 22 },

  // ── Histórico ───────────────────────────────────────────
  historyCard:        { backgroundColor: '#16213E', borderRadius: 16, padding: 16, marginBottom: 12 },
  historyHeader:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  historyDate:        { color: '#ccc', fontSize: 14, fontWeight: '600' },
  historyXp:          { color: '#FFD700', fontWeight: '700', fontSize: 14 },
  historyScores:      { flexDirection: 'row', gap: 16 },
  historyScore:       { alignItems: 'center' },
  historyScoreEmoji:  { fontSize: 20, marginBottom: 4 },
  historyScoreValue:  { color: '#fff', fontSize: 12, fontWeight: '600' },

  // ── Estados vazios e de erro ────────────────────────────
  emptyEmoji:         { fontSize: 56, marginBottom: 16 },
  emptyTitle:         { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 8 },
  emptyText:          { color: '#888', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  loadingText:        { color: '#888', marginTop: 16, fontSize: 14 },
  retryBtn:           { backgroundColor: '#FFD700', borderRadius: 30, paddingHorizontal: 28, paddingVertical: 12, marginTop: 20 },
  retryText:          { color: '#1A1A2E', fontWeight: '700', fontSize: 15 },
  emptyCard:          { backgroundColor: '#16213E', borderRadius: 20, padding: 32, alignItems: 'center', marginBottom: 24 },
  emptyCardEmoji:     { fontSize: 48, marginBottom: 12 },
  emptyCardTitle:     { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyCardText:      { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
