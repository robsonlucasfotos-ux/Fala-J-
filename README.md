# FalaJá — Código do Projeto

App educativo infantil com fonoaudiologia, alfabetização e IA de voz.

---

## Estrutura do projeto

```
falaja/
├── backend/          ← API Node.js + Express + Prisma
│   ├── src/
│   │   ├── server.js           ← entrada principal
│   │   ├── routes/
│   │   │   ├── auth.js         ← login e cadastro da família
│   │   │   ├── children.js     ← perfis das crianças
│   │   │   ├── sessions.js     ← sessões de uso + streak
│   │   │   ├── speech.js       ← IA de voz (Whisper) ⭐
│   │   │   └── progress.js     ← relatório semanal para pais
│   │   ├── middleware/
│   │   │   └── auth.js         ← validação JWT
│   │   └── services/
│   │       └── logger.js
│   └── prisma/
│       └── schema.prisma       ← banco de dados (Family, Child, Session...)
│
└── mobile/           ← App React Native (Expo)
    ├── App.js
    └── src/
        ├── navigation/
        │   └── RootNavigator.js  ← estrutura de telas
        ├── screens/
        │   ├── home/HomeScreen.js           ← tela inicial
        │   └── exercises/SpeechExerciseScreen.js  ← exercício de fala ⭐
        ├── services/
        │   └── api.js            ← chamadas ao backend
        └── store/
            └── index.js          ← Redux (auth, child, session)
```

---

## Como rodar (Backend)

```bash
cd backend

# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais

# 3. Criar banco de dados
npx prisma migrate dev --name init

# 4. Rodar em desenvolvimento
npm run dev
```

---

## Como rodar (Mobile)

```bash
cd mobile

# 1. Instalar dependências
npm install

# 2. Editar o IP do backend em src/services/api.js
# Linha: 'http://192.168.0.100:3000/api'
# Troque pelo IP da sua máquina na rede local

# 3. Rodar
npx expo start
```

---

## Próximos passos (para expandir com o Opus)

### Backend
- [ ] Rota de exercícios do catálogo (`/api/exercises`)
- [ ] Algoritmo adaptativo de nível (sobe/desce baseado no score)
- [ ] Geração de relatório semanal automático (cron job)
- [ ] Modo offline com sincronização
- [ ] Painel clínico para fonoaudiólogos

### Mobile
- [ ] `LoginScreen.js` e `RegisterScreen.js`
- [ ] `AlphabetExerciseScreen.js` — exercícios de letras e sílabas
- [ ] `ProgressScreen.js` — gráfico de evolução para os pais
- [ ] `ProfileScreen.js` — gerenciar filhos e plano
- [ ] Animações Lottie nas conquistas
- [ ] Push notifications para lembrar de usar o app

### IA
- [ ] Fine-tuning do Whisper com fala infantil brasileira
- [ ] Motor de fonética para avaliar sons específicos (ex: R, L, S)
- [ ] Geração automática de novos exercícios com GPT-4

---

## Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Backend | Node.js + Express |
| Banco | PostgreSQL + Prisma ORM |
| Autenticação | JWT |
| IA de voz | OpenAI Whisper |
| Feedback IA | GPT-4o-mini |
| Mobile | React Native + Expo |
| Estado | Redux Toolkit |
| Navegação | React Navigation |
