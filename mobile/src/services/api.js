// Serviço de API — centraliza todas as chamadas ao backend
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = __DEV__
  ? 'http://192.168.0.100:3000/api'  // ⚠️ Troque pelo IP da sua máquina em dev
  : 'https://api.falaja.com.br/api'; // URL de produção

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// Interceptor: injeta o token JWT em toda requisição
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── AUTH ─────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password })
};

// ── CRIANÇAS ─────────────────────────────────────────────
export const childrenAPI = {
  list: () => api.get('/children'),
  create: (data) => api.post('/children', data),
  get: (id) => api.get(`/children/${id}`)
};

// ── SESSÕES ──────────────────────────────────────────────
export const sessionsAPI = {
  start: (childId) => api.post('/sessions/start', { childId }),
  end: (sessionId) => api.post(`/sessions/${sessionId}/end`)
};

// ── PROGRESSO ────────────────────────────────────────────
export const progressAPI = {
  weekly: (childId) => api.get(`/progress/${childId}/weekly`)
};

// ── EXERCÍCIOS ───────────────────────────────────────────
export const exercisesAPI = {
  // Lista exercícios filtrando por tipo e/ou nível da criança
  list: (params = {}) => api.get('/exercises', { params }),
  // Busca um exercício específico pelo ID
  get: (id) => api.get(`/exercises/${id}`),
  // Popula o banco com exercícios iniciais (usar só em dev/setup)
  seed: () => api.post('/exercises/seed'),
};


// ── IA DE VOZ ────────────────────────────────────────────
export const speechAPI = {
  evaluate: async (audioUri, targetWord, childId, sessionId) => {
    const formData = new FormData();
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a',
      name: 'recording.m4a'
    });
    formData.append('targetWord', targetWord);
    formData.append('childId', childId);
    if (sessionId) formData.append('sessionId', sessionId);

    return api.post('/speech/evaluate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export default api;
