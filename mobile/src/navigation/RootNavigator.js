// Navegação principal do FalaJá
// Estrutura: Auth (login/cadastro) → App (tabs principais)
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';

// Telas de autenticação
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Telas principais
import HomeScreen from '../screens/home/HomeScreen';
import PlayScreen from '../screens/play/PlayScreen';
import ProgressScreen from '../screens/progress/ProgressScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

// Telas de jogo
import SpeechExerciseScreen from '../screens/exercises/SpeechExerciseScreen';
import AlphabetExerciseScreen from '../screens/exercises/AlphabetExerciseScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ── TABS PRINCIPAIS (após login) ─────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A1A2E',
          borderTopWidth: 0,
          height: 65,
          paddingBottom: 10
        },
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#888'
      }}
    >
      {/* 🏠 Início — escolha o filho e veja o que fazer hoje */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Início', tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} /> }}
      />
      {/* 🎮 Brincar — exercícios de fala, letras e cognição */}
      <Tab.Screen
        name="Play"
        component={PlayScreen}
        options={{ tabBarLabel: 'Brincar', tabBarIcon: ({ color }) => <TabIcon emoji="🎮" color={color} /> }}
      />
      {/* 📊 Evolução — relatório semanal para os pais */}
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ tabBarLabel: 'Evolução', tabBarIcon: ({ color }) => <TabIcon emoji="⭐" color={color} /> }}
      />
      {/* 👤 Perfil — gerenciar filhos e plano */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Família', tabBarIcon: ({ color }) => <TabIcon emoji="👨‍👩‍👧" color={color} /> }}
      />
    </Tab.Navigator>
  );
}

// ── NAVEGADOR RAIZ ───────────────────────────────────────
export default function RootNavigator() {
  const token = useSelector(state => state.auth.token);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!token ? (
        // Não logado: mostra auth
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        // Logado: mostra app
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="SpeechExercise" component={SpeechExerciseScreen} />
          <Stack.Screen name="AlphabetExercise" component={AlphabetExerciseScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

// Componente auxiliar para ícones do tab
function TabIcon({ emoji, color }) {
  const { Text } = require('react-native');
  return <Text style={{ fontSize: 22, opacity: color === '#FFD700' ? 1 : 0.5 }}>{emoji}</Text>;
}
