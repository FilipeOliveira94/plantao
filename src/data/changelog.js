// What changed in each release (P0-10), newest first. Player-facing notes in pt-BR.
// The "Novidades" screen reads this file; `npm run changelog` writes CHANGELOG.md from it.
// Before tagging a release, add its entry at the top and bump package.json (README, "Cut a release").
export const CHANGELOG = [
  {
    version: 'v0.2.0',
    date: '2026-11-29',
    notes: {
      novidades: [
        'Plano de carreira com 10 títulos, de Acadêmico(a) a Professor(a); quem já jogava mantém o XP e vê uma vez o que mudou no título.',
        'O plantão em andamento fica salvo: depois de recarregar a página ou fechar a aba, dá para retomar de onde parou.',
        'Relógio da consulta maior e no centro da tela; pausar o plantão também pausa a música.',
        '"Aguardar próximo" mostra até que horas o relógio avançou e quem na fila foi afetado.',
        'Na aba Exames, "Expandir tudo / Recolher tudo", e a escolha fica salva para os próximos pacientes.',
        'Pontuação mais justa: diagnóstico e conduta errados rendem pouco XP, e a satisfação mede só a espera.',
        'O tutorial agora passa pela aba Exames antes da decisão.',
      ],
      correcoes: [
        'Sempre há como avançar o tempo quando a sala está livre e não há nada a fazer.',
        'Pacientes que voltam dos exames também perdem a paciência se esperarem demais.',
        'O botão de decisão some na aba Decisão, e pedir um exame não volta a lista para o topo.',
        'Textos do tutorial em português e com o nome certo das abas; botão "Pular tutorial" mais claro.',
        'Acompanhantes desenhados como quem são: mães e avós não aparecem mais como homens.',
      ],
      casos: [],
    },
  },
  {
    version: 'v0.1.0',
    date: '2026-11-29',
    notes: {
      novidades: [
        'Primeira versão: plantões em 5 unidades, de UBS a UTI pediátrica, com fila ordenada pela classificação de risco.',
        'Exames que levam tempo, eventos aleatórios e retorno com contrarreferência.',
        'Hipótese diagnóstica antes de pedir exames, XP, níveis e conquistas.',
        'Primeiro plantão guiado (tutorial), cena isométrica, efeitos sonoros e música por unidade.',
        'Progresso salvo no navegador, com exportar e importar.',
      ],
      correcoes: [],
      casos: [
        '23 casos: 8 de clínica médica, 8 de pediatria e 7 de UTI pediátrica, ainda sem revisão médica.',
      ],
    },
  },
];

/** The group headings, in the order they are shown. */
export const CHANGELOG_GROUPS = [
  { key: 'novidades', label: 'Novidades' },
  { key: 'correcoes', label: 'Correções' },
  { key: 'casos', label: 'Casos' },
];
