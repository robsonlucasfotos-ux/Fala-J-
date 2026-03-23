// Tela de Família — gerenciar filhos, ver plano e adicionar novo perfil
// A mãe ou o pai veem todos os filhos cadastrados e podem adicionar novos
import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { logout, setChildren, selectChild } from '../../store';
import { childrenAPI } from '../../services/api';

// ── Labels amigáveis para o diagnóstico ──────────────────
const DIAGNOSIS_OPTIONS = [
  { value: 'NONE', label: 'Sem diagnóstico',       emoji: '🎈' },
  { value: 'DOWN', label: 'Síndrome de Down',       emoji: '🌟' },
  { value: 'TEA',  label: 'Autismo (TEA)',           emoji: '💙' },
  { value: 'OTHER',label: 'Outro',                  emoji: '💛' },
];

// ── Labels amigáveis para o plano ─────────────────────────
const PLAN_INFO = {
  FREE:    { label: 'Plano Gratuito',  emoji: '🌱', color: '#888' },
  PREMIUM: { label: 'Plano Premium',  emoji: '⭐', color: '#FFD700' },
  CLINIC:  { label: 'Plano Clínica',  emoji: '🏥', color: '#2ECC71' },
};

// ── Computa a idade a partir da data de nascimento ────────
function calcAge(birthDate) {
  if (!birthDate) return '';
  const diff = Date.now() - new Date(birthDate).getTime();
  const age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  return age === 1 ? '1 ano' : `${age} anos`;
}

export default function ProfileScreen() {
  const dispatch    = useDispatch();
  const family      = useSelector(state => state.auth.family);
  const children    = useSelector(state => state.child.list);
  const selected    = useSelector(state => state.child.selected);

  // Controle do modal de adicionar filho
  const [showModal,    setShowModal]    = useState(false);
  const [saving,       setSaving]       = useState(false);

  // Campos do novo filho
  const [newName,      setNewName]      = useState('');
  const [newBirthDate, setNewBirthDate] = useState('');
  const [newDiagnosis, setNewDiagnosis] = useState('NONE');

  const plan = PLAN_INFO[family?.plan] || PLAN_INFO.FREE;

  // ── Seleciona a criança como ativa ────────────────────
  const handleSelectChild = (child) => {
    dispatch(selectChild(child));
    Alert.alert(
      `${child.name} selecionado! 🎉`,
      'Os exercícios e a evolução serão do perfil de ' + child.name + ' agora.',
      [{ text: 'Entendi!' }]
    );
  };

  // ── Salva o novo filho na API e atualiza Redux ─────────
  const handleAddChild = async () => {
    // Validações amigáveis
    if (!newName.trim()) {
      Alert.alert('Faltou o nome! 😊', 'Coloca o nome do seu filho para a gente continuar.');
      return;
    }

    // Valida formato da data: DD/MM/AAAA
    const dateParts = newBirthDate.split('/');
    if (dateParts.length !== 3 || newBirthDate.length !== 10) {
      Alert.alert('Data inválida 📅', 'Use o formato DD/MM/AAAA. Exemplo: 15/03/2020');
      return;
    }
    const [day, month, year] = dateParts;
    const parsedDate = new Date(`${year}-${month}-${day}`);
    if (isNaN(parsedDate.getTime())) {
      Alert.alert('Data inválida 📅', 'Verifique a data de nascimento e tente de novo.');
      return;
    }

    setSaving(true);
    try {
      const res = await childrenAPI.create({
        name:      newName.trim(),
        birthDate: parsedDate.toISOString(),
        diagnosis: newDiagnosis,
      });

      // Atualiza a lista de filhos no Redux
      const updated = [...children, res.data];
      dispatch(setChildren(updated));

      // Seleciona o novo filho automaticamente
      dispatch(selectChild(res.data));

      // Limpa e fecha o modal
      setNewName('');
      setNewBirthDate('');
      setNewDiagnosis('NONE');
      setShowModal(false);

      Alert.alert('Perfil criado! 🎉', `Bem-vindo ao FalaJá, ${res.data.name}!`);
    } catch (err) {
      const message = err.response?.data?.error || 'Não conseguimos criar o perfil agora. Tente de novo.';
      Alert.alert('Algo deu errado 😔', message);
    } finally {
      setSaving(false);
    }
  };

  // ── Formata o campo de data enquanto o usuário digita ──
  const handleDateChange = (text) => {
    // Remove tudo que não for número
    const nums = text.replace(/\D/g, '');
    let formatted = nums;
    if (nums.length >= 3) formatted = nums.slice(0,2) + '/' + nums.slice(2);
    if (nums.length >= 5) formatted = nums.slice(0,2) + '/' + nums.slice(2,4) + '/' + nums.slice(4,8);
    setNewBirthDate(formatted);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Título */}
      <Text style={styles.pageTitle}>Família 👨‍👩‍👧</Text>

      {/* Card da conta da família */}
      <View style={styles.familyCard}>
        <View style={styles.familyTop}>
          <View>
            <Text style={styles.familyName}>{family?.name}</Text>
            <Text style={styles.familyEmail}>{family?.email}</Text>
          </View>
          <View style={[styles.planBadge, { borderColor: plan.color }]}>
            <Text style={styles.planEmoji}>{plan.emoji}</Text>
            <Text style={[styles.planLabel, { color: plan.color }]}>{plan.label}</Text>
          </View>
        </View>

        {/* Mensagem para usuários gratuitos */}
        {family?.plan === 'FREE' && (
          <View style={styles.upgradeBanner}>
            <Text style={styles.upgradeText}>
              🚀 Desbloqueie exercícios ilimitados e relatórios avançados com o Premium!
            </Text>
          </View>
        )}
      </View>

      {/* Seção de filhos */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Crianças cadastradas</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <Text style={styles.addBtnText}>+ Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de filhos */}
      {children.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>👶</Text>
          <Text style={styles.emptyText}>
            Nenhuma criança cadastrada ainda.{'\n'}Adicione o primeiro perfil!
          </Text>
        </View>
      ) : (
        children.map(child => {
          const diagInfo = DIAGNOSIS_OPTIONS.find(d => d.value === child.diagnosis) || DIAGNOSIS_OPTIONS[0];
          const isActive = selected?.id === child.id;

          return (
            <TouchableOpacity
              key={child.id}
              style={[styles.childCard, isActive && styles.childCardActive]}
              onPress={() => handleSelectChild(child)}
              activeOpacity={0.8}
            >
              {/* Emoji e info */}
              <View style={styles.childLeft}>
                <Text style={styles.childEmoji}>{diagInfo.emoji}</Text>
                <View>
                  <Text style={styles.childName}>{child.name}</Text>
                  <Text style={styles.childDetail}>
                    {calcAge(child.birthDate)} · {diagInfo.label}
                  </Text>
                </View>
              </View>

              {/* Stats do filho */}
              <View style={styles.childRight}>
                <View style={styles.childStat}>
                  <Text style={styles.childStatValue}>Nível {child.level}</Text>
                </View>
                <View style={styles.childStat}>
                  <Text style={styles.childStatValue}>{child.totalXp} XP</Text>
                </View>
                {isActive && (
                  <View style={styles.activeDot}>
                    <Text style={styles.activeDotText}>Ativo</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })
      )}

      {/* Botão de sair */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => {
          Alert.alert(
            'Sair do FalaJá?',
            'Você precisará entrar novamente depois.',
            [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Sair', style: 'destructive', onPress: () => dispatch(logout()) }
            ]
          );
        }}
      >
        <Text style={styles.logoutText}>Sair da conta 👋</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />

      {/* ── Modal: adicionar filho ───────────────────────────── */}
      <Modal visible={showModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            {/* Cabeçalho do modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo perfil 👶</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Nome */}
              <Text style={styles.label}>Nome da criança</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Maria"
                placeholderTextColor="#555"
                autoCapitalize="words"
                value={newName}
                onChangeText={setNewName}
              />

              {/* Data de nascimento */}
              <Text style={styles.label}>Data de nascimento</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#555"
                keyboardType="numeric"
                maxLength={10}
                value={newBirthDate}
                onChangeText={handleDateChange}
              />

              {/* Diagnóstico */}
              <Text style={styles.label}>Diagnóstico (opcional)</Text>
              <View style={styles.diagnosisGrid}>
                {DIAGNOSIS_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.diagnosisBtn,
                      newDiagnosis === opt.value && styles.diagnosisBtnActive
                    ]}
                    onPress={() => setNewDiagnosis(opt.value)}
                  >
                    <Text style={styles.diagnosisEmoji}>{opt.emoji}</Text>
                    <Text style={[
                      styles.diagnosisLabel,
                      newDiagnosis === opt.value && styles.diagnosisLabelActive
                    ]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Botão de salvar */}
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleAddChild}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#1A1A2E" />
                ) : (
                  <Text style={styles.saveBtnText}>Criar perfil 🎉</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ── Layout ──────────────────────────────────────────────
  container:            { flex: 1, backgroundColor: '#1A1A2E', padding: 20, paddingTop: 50 },

  // ── Título ──────────────────────────────────────────────
  pageTitle:            { color: '#fff', fontSize: 26, fontWeight: '800', marginBottom: 20 },

  // ── Card da família ─────────────────────────────────────
  familyCard:           { backgroundColor: '#16213E', borderRadius: 20, padding: 20, marginBottom: 24 },
  familyTop:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  familyName:           { color: '#fff', fontSize: 18, fontWeight: '800' },
  familyEmail:          { color: '#888', fontSize: 13, marginTop: 2 },
  planBadge:            { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  planEmoji:            { fontSize: 14 },
  planLabel:            { fontSize: 12, fontWeight: '700' },
  upgradeBanner:        { backgroundColor: '#0F3460', borderRadius: 12, padding: 12, marginTop: 14 },
  upgradeText:          { color: '#FFD700', fontSize: 13, lineHeight: 18 },

  // ── Seção de filhos ─────────────────────────────────────
  sectionHeader:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle:         { color: '#ccc', fontSize: 16, fontWeight: '600' },
  addBtn:               { backgroundColor: '#FFD700', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText:           { color: '#1A1A2E', fontWeight: '800', fontSize: 14 },

  // ── Card do filho ───────────────────────────────────────
  childCard:            { backgroundColor: '#16213E', borderRadius: 18, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderWidth: 2, borderColor: 'transparent' },
  childCardActive:      { borderColor: '#FFD700' },
  childLeft:            { flexDirection: 'row', alignItems: 'center', gap: 12 },
  childEmoji:           { fontSize: 32 },
  childName:            { color: '#fff', fontSize: 16, fontWeight: '700' },
  childDetail:          { color: '#888', fontSize: 12, marginTop: 2 },
  childRight:           { alignItems: 'flex-end', gap: 4 },
  childStat:            { },
  childStatValue:       { color: '#ccc', fontSize: 12 },
  activeDot:            { backgroundColor: '#FFD700', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  activeDotText:        { color: '#1A1A2E', fontSize: 11, fontWeight: '800' },

  // ── Card vazio ──────────────────────────────────────────
  emptyCard:            { backgroundColor: '#16213E', borderRadius: 18, padding: 32, alignItems: 'center', marginBottom: 16 },
  emptyEmoji:           { fontSize: 40, marginBottom: 12 },
  emptyText:            { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 22 },

  // ── Botão de sair ───────────────────────────────────────
  logoutBtn:            { alignItems: 'center', padding: 16, marginTop: 8 },
  logoutText:           { color: '#555', fontSize: 15 },

  // ── Modal ───────────────────────────────────────────────
  modalOverlay:         { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalSheet:           { backgroundColor: '#16213E', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, maxHeight: '88%' },
  modalHeader:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle:           { color: '#fff', fontSize: 22, fontWeight: '800' },
  modalClose:           { color: '#888', fontSize: 22 },

  // ── Inputs do modal ─────────────────────────────────────
  label:                { color: '#ccc', fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  input:                { backgroundColor: '#1A1A2E', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, borderWidth: 1, borderColor: '#2A2A4E' },

  // ── Seletor de diagnóstico ──────────────────────────────
  diagnosisGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  diagnosisBtn:         { backgroundColor: '#1A1A2E', borderRadius: 12, padding: 10, alignItems: 'center', width: '47%', borderWidth: 1, borderColor: '#2A2A4E' },
  diagnosisBtnActive:   { borderColor: '#FFD700', backgroundColor: '#0F3460' },
  diagnosisEmoji:       { fontSize: 24, marginBottom: 4 },
  diagnosisLabel:       { color: '#888', fontSize: 12, textAlign: 'center' },
  diagnosisLabelActive: { color: '#FFD700', fontWeight: '700' },

  // ── Botão de salvar ─────────────────────────────────────
  saveBtn:              { backgroundColor: '#FFD700', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24, marginBottom: 8 },
  saveBtnDisabled:      { opacity: 0.7 },
  saveBtnText:          { color: '#1A1A2E', fontSize: 18, fontWeight: '800' },
});
