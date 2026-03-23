// Tela de Cadastro — a família cria sua conta no FalaJá
// Campos: nome da família, e-mail e senha
// Após cadastro, já faz login automático via Redux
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

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();

  // Validações e cadastro na API
  const handleRegister = async () => {
    // Validações amigáveis
    if (!name.trim()) {
      Alert.alert('Quase lá! 😊', 'Conta pra gente o nome da sua família.');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Faltou o e-mail 📧', 'Precisamos do seu e-mail para criar a conta.');
      return;
    }
    if (!password.trim() || password.length < 6) {
      Alert.alert('Senha curta 🔒', 'A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Ops! 😅', 'As senhas não coincidem. Dá uma olhadinha.');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.register(name.trim(), email.trim().toLowerCase(), password);
      // Já faz login automático — salva token e dados da família
      dispatch(setAuth({ token: res.data.token, family: res.data.family }));
      // A navegação muda automaticamente pelo RootNavigator ao detectar o token
    } catch (err) {
      const message =
        err.response?.data?.error ||
        'Não conseguimos criar a conta agora. Tente de novo em alguns instantes.';
      Alert.alert('Algo deu errado 😔', message);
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
        {/* Cabeçalho acolhedor */}
        <View style={styles.header}>
          <Text style={styles.logo}>👨‍👩‍👧</Text>
          <Text style={styles.title}>Crie sua conta</Text>
          <Text style={styles.subtitle}>
            É rápido, grátis e sua família{'\n'}começa a evoluir hoje mesmo! 🚀
          </Text>
        </View>

        {/* Formulário de cadastro */}
        <View style={styles.form}>
          {/* Nome da família */}
          <Text style={styles.label}>Nome da família</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Família Silva"
            placeholderTextColor="#555"
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
          />

          {/* E-mail */}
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

          {/* Senha */}
          <Text style={styles.label}>Senha</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Mínimo 6 caracteres"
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

          {/* Confirmar senha */}
          <Text style={styles.label}>Confirmar senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Repita a senha"
            placeholderTextColor="#555"
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {/* Botão de cadastro */}
          <TouchableOpacity
            style={[styles.registerButton, loading && styles.registerButtonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#1A1A2E" size="small" />
            ) : (
              <Text style={styles.registerButtonText}>Criar conta grátis 🎉</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Link para voltar ao login */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Já tem uma conta?</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.loginLink}>Fazer login 🔑</Text>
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
    paddingTop: 50,
    paddingBottom: 40,
  },

  // ── Cabeçalho ───────────────────────────────────────────
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 56,
    marginBottom: 8,
  },
  title: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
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

  // ── Botão de cadastro ───────────────────────────────────
  registerButton: {
    backgroundColor: '#FFD700',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: '#1A1A2E',
    fontSize: 18,
    fontWeight: '800',
  },

  // ── Rodapé com link de login ────────────────────────────
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: '#888',
    fontSize: 14,
  },
  loginLink: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
});
