// Features players asked for or that are planned, with their status (PLT-110). Player-facing text in pt-BR.
// The "Sugestões" screen reads this file; it is kept by hand, not fetched at runtime. Each entry names its GitHub
// issue. `version` is the release a done feature shipped in (an entry of src/data/changelog.js) or the milestone a
// planned one is scheduled for.
export const FEATURE_STATUSES = [
  { key: 'in-progress', label: 'Em andamento' },
  { key: 'planned', label: 'Planejado' },
  { key: 'requested', label: 'Pedido, ainda sem data' },
  { key: 'done', label: 'Pronto' },
];

export const FEATURES = [
  { issue: 192, status: 'in-progress', version: 'v0.3.0', title: 'Quatro casos novos por especialidade' },
  { issue: 109, status: 'in-progress', version: 'v0.3.0', title: 'Avaliar cada caso com 1 a 5 estrelas' },
  { issue: 110, status: 'in-progress', version: 'v0.3.0', title: 'Esta página de sugestões' },
  { issue: 31, status: 'planned', version: 'v0.3.0', title: 'Algo novo para desbloquear em cada nível' },
  { issue: 35, status: 'planned', version: 'v0.3.0', title: 'Dificuldade que acompanha o nível da carreira' },
  { issue: 148, status: 'planned', version: 'v0.4.0', title: 'Visual novo, pensado primeiro para o celular' },
  { issue: 78, status: 'requested', title: 'Intercorrências durante o atendimento' },
  { issue: 79, status: 'requested', title: 'Casos que pioram até a parada cardíaca' },
  { issue: 80, status: 'requested', title: 'Casos aleatórios sem fim' },
  { issue: 82, status: 'requested', title: 'Estatísticas da carreira' },
  { issue: 171, status: 'done', version: 'v0.2.1', title: 'Trailer de abertura terminando numa reanimação' },
  { issue: 149, status: 'done', version: 'v0.2.1', title: 'Histórico de plantões' },
  { issue: 146, status: 'done', version: 'v0.2.1', title: 'Recompensa na hora ao acertar um caso' },
  { issue: 144, status: 'done', version: 'v0.2.0', title: 'Relógio em destaque, e a pausa também para a música' },
  { issue: 141, status: 'done', version: 'v0.2.0', title: 'Notas e conquistas que refletem os erros' },
  { issue: 74, status: 'done', version: 'v0.2.0', title: 'Carreira de Acadêmico a Professor' },
];
