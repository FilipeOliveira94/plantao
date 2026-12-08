// What changed in each release (P0-10), newest first. Player-facing notes in pt-BR.
// The "Novidades" screen reads this file. CHANGELOG.md holds the same releases in English, written by hand.
// Before tagging a release, add its entry here and in CHANGELOG.md and bump package.json (README, "Cut a release").
export const CHANGELOG = [
  {
    version: 'v0.3.0',
    date: '2026-12-08',
    notes: {
      novidades: [
        'Cada nível da carreira libera algo: sete unidades novas do nível 4 ao 10, algumas pedindo plantões concluídos num tipo de unidade.',
        'Plantão do dia: um plantão por dia, igual para todos que têm a unidade aberta, com uma única tentativa, sequência de dias e resultado para compartilhar.',
        'Metas diárias e semanais no menu, que rendem XP ao serem cumpridas.',
        'Diário de casos: cada caso já atendido com suas melhores estrelas, o ensino, as referências e um "Tentar de novo".',
        'A dificuldade acompanha o título: supervisionado(a) até Interno(a), residente de R1 a R5 e assistente a partir daí, com a preceptoria barrando condutas danosas no início da carreira.',
        'Depois de Professor(a), a cada 8.000 XP você ganha uma nova "Distinção".',
        'Cada paciente recebe um nome sorteado no plantão, de acordo com o sexo e a idade do caso.',
        'Avalie cada caso de 1 a 5 estrelas, se quiser, na tela de retorno.',
        'Tela "Sugestões" com as funcionalidades pedidas e planejadas, e um botão para sugerir outra.',
        'Aguardar na sala por um exame rápido conta no tempo da consulta; para exames de laboratório, o jogo sugere mandar o paciente aguardar lá fora.',
        'Um paciente que chega durante uma espera na sala interrompe a espera e você escolhe entre atendê-lo ou continuar aguardando.',
      ],
      correcoes: [
        '"Aguardar próximo" aparece sempre que a sala está livre e há algo a esperar, mesmo com o único paciente pausado aguardando exames.',
        'O paciente que volta dos exames perde a paciência enquanto espera ser chamado de novo.',
      ],
      casos: [
        '12 casos novos, ainda sem revisão médica, somando 35. Clínica médica: suspeita de tuberculose pulmonar, lombalgia aguda, DPOC exacerbada e hemorragia digestiva alta.',
        'Pediatria: pneumonia tratada em casa, impetigo, laringite (crupe) e invaginação intestinal.',
        'UTI pediátrica: choque da dengue, coqueluche no lactente, TCE grave com hipertensão intracraniana e síndrome torácica aguda na doença falciforme.',
      ],
    },
  },
  {
    version: 'v0.2.1',
    date: '2026-11-30',
    notes: {
      novidades: [
        'Splins: as "vidas" do plantão. Diagnóstico ou conduta errados custam um Splin, um caso certo devolve um, e se acabarem o coordenador assume o plantão.',
        'Plantões com 5 pacientes em todas as unidades; os Splins são sempre 60% do total de pacientes (3 no plantão padrão).',
        'Acertou? Estrelas, pontos e o carimbo "Diagnóstico certeiro!" aparecem na hora, com som, e uma sequência de acertos ganha um 🔥 na barra superior.',
        'Histórico de plantões: veja como foram os plantões anteriores.',
        'Trailer de abertura na primeira visita, terminando numa reanimação; dá para pular e rever depois.',
        'Tela "Novidades" com o que mudou em cada versão, e a versão do jogo à vista.',
      ],
      correcoes: [
        'A resposta à última pergunta aparece na própria ficha, onde você clicou.',
        'Ao escolher uma unidade, a tela rola até o botão "Iniciar plantão", também no computador.',
        'No celular: custo de tempo visível em cada ação, balões de fala fixos na cena e botão de voltar nas telas de conquistas e de como jogar.',
        '"Expandir ficha" parece um botão, e deslizar para cima ou para baixo também abre e fecha a ficha.',
        'Som e música voltam a tocar no iPhone depois do primeiro toque.',
        'Textos e botões não aparecem mais em azul no iPhone.',
        'No relatório do plantão, um Splin perdido se destaca de um Splin ganho.',
      ],
      casos: [],
    },
  },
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
