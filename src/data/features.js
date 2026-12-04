// Features players asked for or that are planned, with their status (PLT-110). Player-facing text in pt-BR.
// The "Sugestões" screen reads this file; it is kept by hand, not fetched at runtime. Each entry names its GitHub
// issue; `version` is the milestone a scheduled feature is planned for. A feature leaves this list when its release
// ships: it is in the game then, and "Novidades" (src/data/changelog.js) tells what changed.
export const FEATURE_STATUSES = [
  { key: 'in-progress', label: 'Em andamento' },
  { key: 'planned', label: 'Planejado' },
  { key: 'requested', label: 'Pedido, ainda sem data' },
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
];
