// Componente: InclusiveFeedback
// Exibe o resultado do exercício com UX adaptada ao diagnóstico da criança
// Suporta modo DOWN (alto contraste, texto grande, mais tempo) e TEA (azul calmante, sem animações bruscas)
import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useInclusiveMode } from '../hooks/useInclusiveMode';

export default function InclusiveFeedback({ success, feedback, xpEarned, onNext, onRetry }) {
  const { config, eModoDown, eModoTEA } = useInclusiveMode();
  const scaleAnim = useRef(new Animated.Value(0.7)).current;

  // Animação de entrada — mais lenta no modo inclusivo
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: eModoDown ? 25 : 40,   // mais suave para Down
      friction: eModoDown ? 10 : 7,
      useNativeDriver: true,
    }).start();
  }, []);

  // Emoji de feedback adaptado ao diagnóstico
  const emoji = success
    ? (eModoDown ? '🌟' : eModoTEA ? '✅' : '🏆')
    : (eModoDown ? '💪' : eModoTEA ? '🔄' : '💛');

  return (
    <Animated.View style={[
      styles.container,
      { backgroundColor: config.corCard, transform: [{ scale: scaleAnim }] }
    ]}>
      {/* Emoji grande — mais visível no modo Down */}
      <Text style={[styles.emoji, { fontSize: eModoDown ? 80 : 56 }]}>
        {emoji}
      </Text>

      {/* Mensagem de feedback */}
      <Text style={[
        styles.feedback,
        { fontSize: config.tamanhoFonte + 2, color: success ? config.corAcerto : '#fff' }
      ]}>
        {feedback}
      </Text>

      {/* XP ganho */}
      {success && xpEarned > 0 && (
        <View style={[styles.xpBadge, { backgroundColor: config.corDestaque }]}>
          <Text style={styles.xpText}>+{xpEarned} XP! 🎉</Text>
        </View>
      )}

      {/* Botões — maiores no modo Down/TEA */}
      <TouchableOpacity
        style={[
          styles.botao,
          {
            backgroundColor: success ? config.corDestaque : config.corCard,
            borderWidth: success ? 0 : 2,
            borderColor: config.corDestaque,
            paddingVertical: config.botaoGrande ? 20 : 14,
            paddingHorizontal: config.botaoGrande ? 40 : 32,
          }
        ]}
        onPress={success ? onNext : onRetry}
        activeOpacity={0.8}
      >
        <Text style={[
          styles.botaoTexto,
          {
            color: success ? '#1A1A2E' : config.corDestaque,
            fontSize: config.botaoGrande ? 20 : 16,
          }
        ]}>
          {success ? 'Próxima! →' : 'Tentar de novo 💪'}
        </Text>
      </TouchableOpacity>

      {/* Instrução extra para Down — reforço verbal */}
      {eModoDown && (
        <Text style={styles.instrucaoDown}>
          {success ? '👆 Toque para continuar!' : '👆 Toque para tentar de novo!'}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container:    { borderRadius: 24, padding: 28, alignItems: 'center', marginTop: 8 },
  emoji:        { marginBottom: 14 },
  feedback:     { textAlign: 'center', lineHeight: 28, marginBottom: 16, fontWeight: '600' },
  xpBadge:      { borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8, marginBottom: 20 },
  xpText:       { color: '#1A1A2E', fontSize: 18, fontWeight: '800' },
  botao:        { borderRadius: 30, minWidth: 180, alignItems: 'center' },
  botaoTexto:   { fontWeight: '800' },
  instrucaoDown: { color: '#888', fontSize: 14, marginTop: 12 },
});
