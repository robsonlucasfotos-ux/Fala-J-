// Tela de Login — entrada do FalaJá
// A mãe ou o pai fazem login com e-mail e senha para acessar o app
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setAuth } from '../../store';
import { authAPI } from '../../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();

  // Faz login chamando a API e salva o token no Redux
  const handleLogin = async () => {
    // Validação simples antes de enviar
    if (!email.trim() || !password.trim()) {
      Alert.alert('Opa! 😅', 'Preencha o e-mail e a senha para entrar.');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.login(email.trim().toLowerCase(), password);
      // Salva token e dados da família no estado global
      dispatch(setAuth({ token: res.data.token, family: res.data.family }));
      // A navegação é automática — o RootNavigator detecta o token e muda para MainTabs
    } catch (err) {
      const message =
        err.response?.data?.error ||
        'Não conseguimos conectar. Verifique sua internet e tente de novo.';
      Alert.alert('Não foi dessa vez 😔', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo e boas-vindas */}
        <View style={styles.header}>
          <Text style={styles.logo}>🗣️</Text>
          <Text style={styles.appName}>FalaJá</Text>
          <Text style={styles.tagline}>
            Transformando tempo de tela{'\n'}em desenvolvimento real ✨
          </Text>
        </View>

        {/* Formulário de login */}
        <View style={styles.form}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seu@email.com"
            placeholderTextColor="#555"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Sua senha"
              placeholderTextColor="#555"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {/* Botão de entrar */}
          <TouchableOpacity
            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#1A1A2E" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>Entrar 🚀</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Link para cadastro */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Ainda não tem conta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Criar conta grátis ✨</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // ── Layout principal ────────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },

  // ── Cabeçalho com logo ──────────────────────────────────
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 64,
    marginBottom: 8,
  },
  appName: {
    color: '#FFD700',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tagline: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  // ── Formulário ──────────────────────────────────────────
  form: {
    backgroundColor: '#16213E',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  label: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#1A1A2E',
    borderRadius: 12,
    padding: 14,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2A2A4E',
  },

  // ── Campo de senha com botão de ver ─────────────────────
  passwordRow: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: 'absolute',
    right: 14,
    top: 12,
  },
  eyeIcon: {
    fontSize: 22,
  },

  // ── Botão de login ──────────────────────────────────────
  loginButton: {
    backgroundColor: '#FFD700',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#1A1A2E',
    fontSize: 18,
    fontWeight: '800',
  },

  // ── Rodapé com link de cadastro ─────────────────────────
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: '#888',
    fontSize: 14,
  },
  registerLink: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
});
