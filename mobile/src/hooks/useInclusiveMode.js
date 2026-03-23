// Hook: useInclusiveMode
// Retorna configurações de UX adaptadas ao diagnóstico da criança
// Uso: const { config } = useInclusiveMode();
//
// Diagnósticos suportados:
//   DOWN  → botões maiores, cores de alto contraste, animações mais lentas, mais repetição
//   TEA   → menos estímulos simultâneos, tons calmantes, transições suaves, rotina previsível
//   NONE / OTHER → padrão do app
import { useSelector } from 'react-redux';

// ── Configurações padrão (sem diagnóstico) ─────────────────
const CONFIG_PADRAO = {
  // Tamanhos
  botaoGrande:        false,
  tamanhoBotao:       90,
  tamanhoEmoji:       72,
  tamanhoTextoOpcao:  26,
  tamanhoFonte:       16,

  // Tempo (ms)
  tempoEntreEtapas:   800,    // pausa entre acerto e próximo exercício
  tempoPulso:         600,    // velocidade da animação de pulse

  // Visual
  altoContraste:      false,
  corFundo:           '#1A1A2E',
  corCard:            '#16213E',
  corDestaque:        '#FFD700',
  corAcerto:          '#0D7A3E',
  corErro:            '#E94560',

  // Comportamento
  repeticaoAutomatica: false,   // repete o enunciado automaticamente
  mostrarDica:         false,   // mostra a dica logo de início
  feedbackSonoro:      true,
  transicaoLenta:      false,
};

// ── Configurações para Síndrome de Down ───────────────────
// Foco: botões maiores, mais tempo, repetição, contraste alto
const CONFIG_DOWN = {
  ...CONFIG_PADRAO,
  botaoGrande:         true,
  tamanhoBotao:        120,   // 33% maior
  tamanhoEmoji:        90,    // mais visível
  tamanhoTextoOpcao:   34,    // letras maiores nas opções
  tamanhoFonte:        20,

  tempoEntreEtapas:    1800,  // mais tempo para processar a resposta
  tempoPulso:          900,   // animações mais lentas

  altoContraste:       true,
  corFundo:            '#0D0D1A',  // fundo mais escuro para melhor contraste
  corDestaque:         '#FFE033',  // amarelo ligeiramente mais forte
  corAcerto:           '#00A550',

  repeticaoAutomatica: true,   // repete o estímulo automaticamente
  mostrarDica:         true,   // dica visível desde o início
  transicaoLenta:      true,
};

// ── Configurações para TEA (Autismo) ─────────────────────
// Foco: menos estímulos, cores calmantes, rotina previsível, sem surpresas
const CONFIG_TEA = {
  ...CONFIG_PADRAO,
  botaoGrande:         true,
  tamanhoBotao:        110,
  tamanhoEmoji:        80,
  tamanhoTextoOpcao:   30,
  tamanhoFonte:        18,

  tempoEntreEtapas:    1500,  // transições um pouco mais lentas
  tempoPulso:          1000,  // pulse mais suave e devagar

  altoContraste:       false,
  corFundo:            '#12122A',  // azul-marinho bem escuro (calmante)
  corCard:             '#1B1B40',
  corDestaque:         '#7EB8F7',  // azul suave (associado ao TEA, menos estimulante que amarelo)
  corAcerto:           '#4CAF7D',
  corErro:             '#C0392B',

  repeticaoAutomatica: false,
  mostrarDica:         true,   // dica disponível de início para reduzir ansiedade
  transicaoLenta:      true,
};

// ── Hook principal ────────────────────────────────────────
export function useInclusiveMode() {
  const child = useSelector(state => state.child.selected);
  const diagnosis = child?.diagnosis || 'NONE';

  let config;
  let modoAtivo;

  switch (diagnosis) {
    case 'DOWN':
      config = CONFIG_DOWN;
      modoAtivo = 'down';
      break;
    case 'TEA':
      config = CONFIG_TEA;
      modoAtivo = 'tea';
      break;
    default:
      config = CONFIG_PADRAO;
      modoAtivo = 'padrao';
  }

  return {
    config,
    modoAtivo,
    eModoDown:    modoAtivo === 'down',
    eModoTEA:     modoAtivo === 'tea',
    eModoInclusivo: modoAtivo !== 'padrao',
  };
}
