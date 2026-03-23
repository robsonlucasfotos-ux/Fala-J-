// Tela inicial — escolhe o filho e vê o desafio do dia
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { setChildren, selectChild, startSession } from '../../store';
import { childrenAPI, sessionsAPI } from '../../services/api';

export default function HomeScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const { list: children, selected } = useSelector(state => state.child);
  const family = useSelector(state => state.auth.family);

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      const res = await childrenAPI.list();
      dispatch(setChildren(res.data));
      if (res.data.length > 0 && !selected) dispatch(selectChild(res.data[0]));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartActivity = async (type) => {
    try {
      if (!selected) return;
      const res = await sessionsAPI.start(selected.id);
      dispatch(startSession(res.data.session));

      if (type === 'speech')   navigation.navigate('SpeechExercise');
      if (type === 'alphabet') navigation.navigate('AlphabetExercise');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color="#FFD700" size="large" />
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Saudação */}
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.greeting}>Olá, {family?.name?.split(' ')[0]}! 👋</Text>
          <Text style={styles.sub}>Que tal brincar um pouco hoje?</Text>
        </View>
        <Text style={styles.streakBadge}>🔥 {selected?.streak || 0} dias</Text>
      </View>

      {/* Seletor de filho */}
      {children.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.childRow}>
          {children.map(child => (
            <TouchableOpacity
              key={child.id}
              style={[styles.childChip, selected?.id === child.id && styles.childChipActive]}
              onPress={() => dispatch(selectChild(child))}
            >
              <Text style={styles.childChipEmoji}>
                {child.diagnosis === 'DOWN' ? '🌟' : child.diagnosis === 'TEA' ? '💙' : '🎈'}
              </Text>
              <Text style={[styles.childChipName, selected?.id === child.id && styles.childChipNameActive]}>
                {child.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* XP e nível */}
      {selected && (
        <View style={styles.xpCard}>
          <Text style={styles.xpName}>{selected.name}</Text>
          <Text style={styles.xpLevel}>Nível {selected.level} · {selected.totalXp} XP total</Text>
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${(selected.totalXp % 100)}%` }]} />
          </View>
        </View>
      )}

      {/* Atividades do dia */}
      <Text style={styles.sectionTitle}>Brincar agora 🎮</Text>

      <TouchableOpacity style={[styles.activityCard, { backgroundColor: '#0F3460' }]}
        onPress={() => handleStartActivity('speech')}>
        <Text style={styles.activityEmoji}>🗣️</Text>
        <View style={styles.activityInfo}>
          <Text style={styles.activityTitle}>Falar palavras</Text>
          <Text style={styles.activityDesc}>Exercícios de pronúncia com a IA</Text>
        </View>
        <Text style={styles.activityXp}>+20 XP</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.activityCard, { backgroundColor: '#0D7A3E' }]}
        onPress={() => handleStartActivity('alphabet')}>
        <Text style={styles.activityEmoji}>📚</Text>
        <View style={styles.activityInfo}>
          <Text style={styles.activityTitle}>Letras e sílabas</Text>
          <Text style={styles.activityDesc}>Aprender a ler brincando</Text>
        </View>
        <Text style={styles.activityXp}>+15 XP</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.activityCard, { backgroundColor: '#7B2D8B' }]}>
        <Text style={styles.activityEmoji}>🧠</Text>
        <View style={styles.activityInfo}>
          <Text style={styles.activityTitle}>Jogos de memória</Text>
          <Text style={styles.activityDesc}>Atenção e raciocínio</Text>
        </View>
        <Text style={styles.activityXp}>+10 XP</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: '#1A1A2E', padding: 20, paddingTop: 50 },
  center:               { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1A1A2E' },
  greetingRow:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting:             { color: '#fff', fontSize: 22, fontWeight: '700' },
  sub:                  { color: '#888', fontSize: 14, marginTop: 2 },
  streakBadge:          { backgroundColor: '#16213E', color: '#FFD700', padding: 8, borderRadius: 12, fontWeight: '700' },
  childRow:             { marginBottom: 20 },
  childChip:            { backgroundColor: '#16213E', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, marginRight: 10, alignItems: 'center', flexDirection: 'row', gap: 6 },
  childChipActive:      { backgroundColor: '#FFD700' },
  childChipEmoji:       { fontSize: 18 },
  childChipName:        { color: '#ccc', fontWeight: '600' },
  childChipNameActive:  { color: '#1A1A2E' },
  xpCard:               { backgroundColor: '#16213E', borderRadius: 16, padding: 16, marginBottom: 24 },
  xpName:               { color: '#fff', fontWeight: '700', fontSize: 16 },
  xpLevel:              { color: '#888', fontSize: 12, marginTop: 2, marginBottom: 10 },
  xpBar:                { height: 8, backgroundColor: '#0F3460', borderRadius: 4 },
  xpFill:               { height: 8, backgroundColor: '#FFD700', borderRadius: 4 },
  sectionTitle:         { color: '#ccc', fontSize: 16, fontWeight: '600', marginBottom: 14 },
  activityCard:         { borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  activityEmoji:        { fontSize: 36, marginRight: 16 },
  activityInfo:         { flex: 1 },
  activityTitle:        { color: '#fff', fontSize: 16, fontWeight: '700' },
  activityDesc:         { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 3 },
  activityXp:           { color: '#FFD700', fontWeight: '800', fontSize: 14 },
});
