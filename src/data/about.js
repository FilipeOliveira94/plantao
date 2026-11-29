// The disclaimer and privacy note approved in docs/LEGAL-REVIEW.md ("Disclaimer and privacy note"), word for word.
// The doc is the source of truth: change it there first; tools/test-about.mjs fails when the two differ.
// The sentence "ainda não foram revisados por um médico" changes once every case is reviewed (v1.0).

/** Full version: the menu's "Sobre o jogo". */
export const ABOUT = {
  sections: [
    {
      heading: 'Aviso',
      paragraphs: [
        'Plantão é um jogo educativo, feito para médicos e estudantes de medicina. Não é atendimento médico, não cria relação médico-paciente e não serve para orientar o cuidado de nenhuma pessoa real.',
        'Pacientes, nomes, unidades e histórias são fictícios. Qualquer semelhança com pessoas ou serviços reais é coincidência.',
        'Os casos foram escritos com apoio de inteligência artificial, a partir das diretrizes e artigos citados em cada atendimento, e ainda não foram revisados por um médico. Podem ter erros ou ficar desatualizados. Não substituem o julgamento clínico, os protocolos da sua instituição, as diretrizes vigentes nem a bula.',
        'Os medicamentos aparecem pelo nome genérico (DCB). O jogo não promove nenhum produto.',
        'A fila usa as cores e os tempos-alvo da classificação de risco, sem os fluxogramas do Sistema Manchester. O jogo não tem vínculo com os autores do sistema, com o Grupo Brasileiro de Classificação de Risco, com o Ministério da Saúde nem com o SUS.',
      ],
    },
    {
      heading: 'Privacidade',
      paragraphs: [
        'O jogo não pede cadastro e não envia dados. Seu progresso fica salvo só neste navegador; você pode exportá-lo ou zerá-lo no menu. O site é hospedado no GitHub Pages, que registra acessos conforme a política de privacidade do GitHub. O link "Relatar um problema" abre uma issue pública no GitHub, fora do jogo.',
      ],
    },
  ],
  // the channel Filipe chose (P0-04); strings are text, objects are links
  contact: {
    label: 'Contato:',
    parts: [
      'abra uma issue em ',
      { text: 'github.com/FilipeOliveira94/plantao/issues', href: 'https://github.com/FilipeOliveira94/plantao/issues' },
      ' ou escreva para ',
      { text: 'filipeoliveira94@hotmail.com', href: 'mailto:filipeoliveira94@hotmail.com' },
      '.',
    ],
  },
};

/** Short version: the menu and the shift screen. */
export const SHORT_NOTICE = 'Jogo educativo com casos fictícios, para médicos e estudantes de medicina. Não é orientação médica.';
