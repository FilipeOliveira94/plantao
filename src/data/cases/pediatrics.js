// General pediatrics cases. Player-facing text is pt-BR by design.
// In pediatrics the history usually comes from a caregiver, so it arrives filtered.

export default [
  {
    id: 'peds-bronchiolitis',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs', 'upa', 'hospital'],
    difficulty: 1,
    patient: {
      name: 'Enzo Gabriel', age: '4 meses', sex: 'M',
      look: { skin: '#e2b896', hair: '#4a3020', shirt: '#9fd3e6', figure: 'm', build: 'infant' },
      companion: { name: 'Jéssica (mãe)', look: { skin: '#d9a77f', hair: '#2b1b12', shirt: '#e85d75', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Coriza e “chiado no peito” há 3 dias.',
      priority: 'yellow',
      vitals: { FC: '148 bpm', FR: '52 irpm', Tax: '37,8 °C', SpO2: '95%', Peso: '6,8 kg' },
      note: 'Irmão de 3 anos na creche, “sempre gripado”.',
    },
    opening: 'Ele tá com esse chiado, doutor(a), e fica cansadinho quando mama. Fiquei com medo de ser pneumonia.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou?', a: 'Começou com o nariz escorrendo, espirrando. Ontem começou a tossir e a chiar.' },
      { id: 'mamada', cat: 'Sinais de alarme', q: 'Está mamando bem? Quanto em relação ao normal?', a: 'Mama sim, só que para no meio pra respirar e depois volta. Acho que mama quase igual.', key: true },
      { id: 'apneia', cat: 'Sinais de alarme', q: 'Já parou de respirar ou ficou roxinho?', a: 'Não, graças a Deus. Roxinho nunca.', key: true },
      { id: 'fralda', cat: 'Sinais de alarme', q: 'Quantas fraldas molhadas por dia?', a: 'Normal, umas seis, sete.' },
      { id: 'nascimento', cat: 'Antecedentes', q: 'Nasceu de quantas semanas? Teve algum problema ao nascer?', a: 'Nasceu de 39 semanas, parto normal, foi pra casa junto comigo.', key: true },
      { id: 'cardio', cat: 'Antecedentes', q: 'Tem alguma doença do coração ou do pulmão?', a: 'Não, o pediatra falou que ele é saudável.' },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinas em dia?', a: 'Em dia, tá na caderneta. Tomou as de 4 meses semana passada.' },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio?', a: 'Minha sogra mandou dar um xarope de guaco… dei duas vezes. E soro no nariz.' },
      { id: 'tosse_acesso', cat: 'HDA', q: 'A tosse vem em crises, guinchos ou vômitos depois da tosse?', a: 'Não, é uma tossinha normal, com catarro.' },
      { id: 'contato', cat: 'Epidemiologia', q: 'Alguém em casa está doente?', a: 'O irmão dele, que vai pra creche. Vive gripado.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Sibilos expiratórios e crepitações finas difusas bilaterais. Tiragem subcostal leve. Sem gemência, sem batimento de asa nasal.', key: true },
      { id: 'geral', label: 'Estado geral', finding: 'Ativo, reativo, corado, hidratado. Choro forte.' },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Ritmo regular, sem sopros, TEC < 2 s.' },
      { id: 'nariz', label: 'Vias aéreas superiores', finding: 'Rinorreia hialina abundante, obstrução nasal.' },
    ],
    exams: {
      chest_xray: { result: 'Hiperinsuflação, espessamento peribrônquico, sem consolidação.', relevance: 'unnecessary', note: 'Radiografia não é rotina na bronquiolite típica.' },
      cbc: { result: 'Leucócitos 9.800/mm³, linfocitose relativa.', relevance: 'unnecessary' },
      crp: { result: '6 mg/L.', relevance: 'unnecessary' },
      rapid_covid: { result: 'Não reagente.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'bva', label: 'Bronquiolite viral aguda', kind: 'correct' },
        { id: 'asma', label: 'Lactente sibilante / asma', kind: 'plausible' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana', kind: 'plausible' },
        { id: 'coqueluche', label: 'Coqueluche', kind: 'clearly-wrong' },
        { id: 'cardiopatia', label: 'Cardiopatia congênita descompensada', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'suporte', label: 'Suporte em domicílio: lavagem nasal com SF, manter aleitamento, orientar sinais de alarme e reavaliar em 24–48 h.', kind: 'correct' },
        { id: 'salbu_cort', label: 'Salbutamol inalatório com espaçador a cada 4 h e prednisolona oral por 3 dias pelos sibilos; manter o aleitamento e reavaliar na unidade em 24–48 h.', kind: 'plausible' },
        // TODO(medical review): tagged clearly wrong because SpO2 95%, feeding almost as usual and 6–7 wet diapers rule out
        // oxygen and IV fluids; the retractions make it tempting, so confirm it should not count as plausible.
        { id: 'internar_o2', label: 'Internar para oxigenoterapia e hidratação venosa, com monitorização contínua da SpO2 e reavaliação diária.', kind: 'clearly-wrong' },
        { id: 'amoxi', label: 'Amoxicilina oral por 7 dias pelas crepitações, radiografia de tórax e reavaliação na unidade em 48 h.', kind: 'plausible' },
        { id: 'xarope', label: 'Xarope antitussígeno e descongestionante nasal para aliviar a tosse e a obstrução; manter o aleitamento.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'Bronquiolite é diagnóstico clínico em menores de 2 anos: pródromo de vias aéreas superiores seguido de tosse, taquipneia, sibilos e/ou crepitações. Sem fatores de risco (prematuridade, < 12 semanas, cardiopatia, pneumopatia, imunodeficiência), com SpO2 ≥ 90–92%, sem apneia e aceitando > 50% da dieta, o manejo é domiciliar. Broncodilatador, corticoide, antibiótico, radiografia e exames laboratoriais não são recomendados de rotina. Antitussígenos e descongestionantes são contraindicados em lactentes.',
    references: [
      'Ralston SL, et al. Clinical Practice Guideline: The Diagnosis, Management, and Prevention of Bronchiolitis. Pediatrics. 2014;134(5):e1474–e1502.',
      'Sociedade Brasileira de Pediatria. Diretrizes para o manejo da infecção causada pelo Vírus Sincicial Respiratório (VSR). 2017.',
    ],
  },

  {
    id: 'peds-acute-otitis-media',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs', 'upa', 'hospital'],
    difficulty: 1,
    patient: {
      name: 'Sofia Lima', age: '2 anos e 3 meses', sex: 'F',
      look: { skin: '#f0c9a6', hair: '#c98a3e', shirt: '#f4a6c6', figure: 'f', build: 'child' },
      companion: { name: 'Marcos (pai)', look: { skin: '#e0b48f', hair: '#2a1a12', shirt: '#3d5a80', figure: 'm', build: 'adult' } },
    },
    triage: {
      complaint: 'Febre e choro intenso à noite.',
      priority: 'yellow',
      vitals: { FC: '138 bpm', FR: '28 irpm', Tax: '39,4 °C', SpO2: '98%', Peso: '12,5 kg' },
      note: 'Pai refere que “a mãe sabe melhor”.',
    },
    opening: 'Ela tá chatinha, doutor(a). Quem fica mais com ela é a mãe, mas ela tá no trabalho… acho que teve febre ontem à noite.',
    questions: [
      { id: 'febre', cat: 'HDA', q: 'Desde quando a febre? Mediu?', a: 'Ontem à noite. Medi não, mas tava pelando. Aqui deu quase 39 e meio, né?' },
      { id: 'orelha', cat: 'HDA', q: 'Ela mexe ou puxa alguma orelha?', a: 'Agora que você falou… fica pondo a mão na orelha direita e chorando quando deita.', key: true },
      { id: 'dor_tempo', cat: 'HDA', q: 'Há quanto tempo está com essa dor/choro?', a: 'Desde ontem de noite. Não dormiu nada, chorou muito.', key: true },
      { id: 'coriza', cat: 'HDA', q: 'Teve resfriado antes?', a: 'Tá com o nariz escorrendo faz uns quatro dias.' },
      { id: 'secrecao', cat: 'HDA', q: 'Saiu secreção do ouvido?', a: 'Não vi nada saindo.' },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio?', a: 'Dei dipirona de gotinha, a mesma dose que tava na receita da última vez. Baixou um pouco e voltou.' },
      { id: 'atb_previo', cat: 'Medicações', q: 'Usou antibiótico no último mês?', a: 'Acho que não… espera, vou mandar mensagem pra mãe. (lê o celular) Ela disse que não, último foi faz uns seis meses.', key: true },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a algum remédio?', a: '(lê o celular) A mãe disse que não tem.', key: true },
      { id: 'creche', cat: 'Epidemiologia', q: 'Vai à creche?', a: 'Vai, desde o ano passado.' },
      { id: 'sinais', cat: 'Sinais de alarme', q: 'Está sonolenta demais, vomitando muito, com manchas na pele ou rigidez no pescoço?', a: 'Não, quando a febre baixa ela até brinca.' },
    ],
    physical: [
      { id: 'geral', label: 'Estado geral', finding: 'Irritada, mas consolável no colo do pai. Ativa entre os picos febris.' },
      { id: 'meningeo', label: 'Sinais meníngeos', finding: 'Ausentes. Pescoço livre.' },
      { id: 'oro', label: 'Oroscopia', finding: 'Hiperemia leve de orofaringe, sem exsudato.' },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Sem alterações.' },
    ],
    exams: {
      otoscopy: { result: 'Membrana timpânica direita hiperemiada, opaca e abaulada, sem reflexo luminoso. Esquerda normal.', relevance: 'key' },
      cbc: { result: 'Leucócitos 13.500/mm³.', relevance: 'unnecessary' },
      crp: { result: '28 mg/L.', relevance: 'unnecessary' },
      chest_xray: { result: 'Sem alterações.', relevance: 'unnecessary' },
      urine_dipstick: { result: 'Negativa.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'oma', label: 'Otite média aguda (direita)', kind: 'correct' },
        { id: 'ome', label: 'Otite média com efusão (direita)', kind: 'plausible' },
        { id: 'oe', label: 'Otite externa (direita)', kind: 'clearly-wrong' },
        { id: 'faringite', label: 'Faringite viral com otalgia reflexa', kind: 'plausible' },
        { id: 'denticao', label: 'Erupção dentária (molares)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'amoxi', label: 'Amoxicilina em dose alta (80–90 mg/kg/dia) por 7–10 dias + analgesia; reavaliar se não melhorar em 48–72 h.', kind: 'correct' },
        { id: 'gotas', label: 'Gotas otológicas com antibiótico e corticoide por 7 dias + analgesia; reavaliar se não melhorar em 48–72 h.', kind: 'clearly-wrong' },
        { id: 'ceftri', label: 'Ceftriaxona IM em dose única como primeira escolha + analgesia; reavaliar se a febre persistir em 48 h.', kind: 'plausible' },
        { id: 'orl', label: 'Encaminhar ao otorrino para timpanocentese e cultura da secreção antes de iniciar qualquer antibiótico.', kind: 'clearly-wrong' },
        { id: 'observar', label: 'Observação vigilante por 48–72 h, sem antibiótico e sem analgesia; retornar se a febre persistir.', kind: 'plausible' },
      ],
    },
    teaching: 'OMA é diagnosticada pelo abaulamento moderado/intenso da membrana timpânica (ou otorreia nova) com sinais inflamatórios. Febre ≥ 39 °C ou otalgia moderada a grave caracteriza OMA grave, com indicação de antibiótico em qualquer idade. Primeira escolha: amoxicilina em dose alta, se não houve uso nos últimos 30 dias e sem alergia. Analgesia é parte obrigatória do tratamento. Gotas otológicas não tratam OMA com membrana íntegra.',
    references: [
      'Lieberthal AS, et al. The Diagnosis and Management of Acute Otitis Media. Pediatrics. 2013;131(3):e964–e999.',
      'Sociedade Brasileira de Pediatria. Otite média aguda: diagnóstico e tratamento (Documento Científico). 2021.',
    ],
  },

  {
    id: 'peds-gastroenteritis-plan-b',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs', 'upa', 'hospital'],
    difficulty: 2,
    patient: {
      name: 'Pedro Henrique', age: '1 ano e 6 meses', sex: 'M',
      look: { skin: '#9a6644', hair: '#1c120c', shirt: '#ffd166', figure: 'm', build: 'child' },
      companion: { name: 'Dona Lúcia (avó)', look: { skin: '#8a5a3c', hair: '#cfcfcf', shirt: '#6a994e', figure: 'f', build: 'elder' } },
    },
    triage: {
      complaint: 'Diarreia e vômitos há 2 dias.',
      priority: 'yellow',
      vitals: { FC: '142 bpm', FR: '30 irpm', Tax: '37,6 °C', SpO2: '98%', Peso: '10,4 kg' },
      note: 'Avó cuida da criança durante o dia.',
    },
    opening: 'Ele tá molinho, doutor(a). Minha filha trabalha, sou eu que cuido. Não para a diarreia, e hoje começou a vomitar.',
    questions: [
      { id: 'evacuacoes', cat: 'HDA', q: 'Quantas evacuações por dia? Como são?', a: 'Ih, muitas… umas seis, sete. Bem aguada, amarela, cheiro forte.' },
      { id: 'sangue', cat: 'Sinais de alarme', q: 'Tem sangue ou muco nas fezes?', a: 'Sangue não vi não. Catarrinho às vezes.', key: true },
      { id: 'vomitos', cat: 'HDA', q: 'Quantas vezes vomitou?', a: 'Hoje umas três vezes. Ontem não.' },
      { id: 'diurese', cat: 'Sinais de alarme', q: 'Quantas fraldas molhou hoje?', a: 'Hoje só uma, bem amarelinha, de manhã.', key: true },
      { id: 'sede', cat: 'Sinais de alarme', q: 'Ele está com sede? Aceita líquido?', a: 'Quando dou água ele pega o copo com as duas mãos, bebe tudo. Aí às vezes vomita.', key: true },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio ou chá?', a: 'Dei chá de folha de goiabeira e um remédio de farmácia pra prender, que o moço indicou. Não sei o nome.' },
      { id: 'meds_nome', cat: 'Medicações', q: 'Consegue ver o nome do remédio da farmácia?', a: '(liga para a filha) Ela disse que é loperamida, tá escrito na caixa.', requires: 'meds', key: true },
      { id: 'alimentacao', cat: 'HDA', q: 'Está mamando ou comendo?', a: 'Comer, quase nada. Mama no peito da mãe à noite.' },
      { id: 'creche', cat: 'Epidemiologia', q: 'Outras crianças com diarreia? Água de onde?', a: 'Na creche teve outros. Água da torneira, a gente ferve… às vezes.' },
      { id: 'vacina', cat: 'Antecedentes', q: 'Tomou a vacina do rotavírus?', a: 'A caderneta tá com minha filha… acho que tomou tudo.' },
      { id: 'abdome', cat: 'Sinais de alarme', q: 'Ele tem crises de choro com dor, encolhendo as pernas?', a: 'Não, ele tá mais é parado, molinho.' },
    ],
    physical: [
      { id: 'geral', label: 'Estado geral', finding: 'Irritado, chora sem lágrimas.', key: true },
      { id: 'olhos', label: 'Olhos e mucosas', finding: 'Olhos fundos, mucosas secas.', key: true },
      { id: 'prega', label: 'Sinal da prega (turgor)', finding: 'A prega cutânea desaparece lentamente (< 2 s).', key: true },
      { id: 'pulso', label: 'Pulso e enchimento capilar', finding: 'Pulso cheio, TEC 2–3 s.' },
      { id: 'abdome', label: 'Abdome', finding: 'Ruídos hidroaéreos aumentados, flácido, indolor, sem massas.' },
    ],
    exams: {
      electrolytes: { result: 'Na 136 mEq/L · K 3,6 mEq/L · Cl 104 mEq/L', relevance: 'unnecessary' },
      cbc: { result: 'Hb 11,9 g/dL, leucócitos 10.200/mm³.', relevance: 'unnecessary' },
      capillary_glucose: { result: '88 mg/dL', relevance: 'neutral' },
      abdominal_us: { result: 'Alças com conteúdo líquido, sem sinal do alvo.', relevance: 'unnecessary' },
      urine_dipstick: { result: 'Densidade elevada, sem leucócitos ou nitrito.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'gea_a', label: 'Diarreia aguda sem desidratação', kind: 'plausible' },
        { id: 'gea_b', label: 'Diarreia aguda com desidratação (algum grau)', kind: 'correct' },
        { id: 'gea_c', label: 'Diarreia aguda com desidratação grave', kind: 'plausible' },
        { id: 'disenteria', label: 'Disenteria bacteriana aguda (provável shigelose)', kind: 'clearly-wrong' },
        { id: 'invaginacao', label: 'Invaginação intestinal (intussuscepção)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'plano_b', label: 'Plano B: TRO com SRO na unidade (50–100 mL/kg em 4–6 h), reavaliar; depois Plano A em casa com zinco por 10–14 dias. Suspender loperamida.', kind: 'correct' },
        { id: 'plano_c', label: 'Plano C: hidratação venosa rápida em fases na unidade, reavaliando a cada hora; depois Plano A em casa com zinco por 10–14 dias. Suspender loperamida.', kind: 'plausible' },
        { id: 'plano_a', label: 'Plano A direto: alta com soro caseiro e SRO após cada evacuação, zinco por 10–14 dias e retorno se piorar.', kind: 'plausible' },
        { id: 'atb', label: 'Antibiótico oral pelo muco nas fezes, SRO em casa após cada evacuação e zinco; suspender loperamida e retornar em 48 h.', kind: 'clearly-wrong' },
        { id: 'loperamida', label: 'Manter loperamida e associar antiemético; SRO em casa após cada evacuação e retornar em 24 h se não melhorar.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'Pela avaliação do estado de hidratação do Ministério da Saúde/OMS, dois ou mais sinais entre irritação, olhos fundos, sede intensa e prega que desaparece lentamente indicam “algum grau de desidratação”: Plano B, com reidratação oral supervisionada na unidade. Plano C fica para desidratação grave (letargia, incapacidade de beber, prega muito lenta, pulso fraco). Antidiarreicos como loperamida são contraindicados em crianças. Zinco reduz duração e gravidade.',
    references: [
      'Brasil. Ministério da Saúde. Manejo do paciente com diarreia (cartaz/fluxograma Planos A, B e C). Brasília, 2023.',
      'World Health Organization. The treatment of diarrhoea: a manual for physicians and other senior health workers. 4th rev. Geneva, 2005.',
      'Guarino A, et al. ESPGHAN/ESPID Evidence-based Guidelines for the Management of Acute Gastroenteritis in Children in Europe. JPGN. 2014;59:132–152.',
    ],
    // P1-07: left without oral rehydration, some dehydration becomes severe dehydration (Plan C). Signs and plans from the
    // Ministry of Health poster (2023 edition): hydration assessment table, Plan C and "Uso de medicamentos".
    deterioration: {
      priority: 'red',
      vitals: { FC: '176 bpm', FR: '38 irpm', Tax: '37,8 °C', SpO2: '98%', Peso: '10,4 kg' },
      note: 'Na sala de espera, evacuou mais duas vezes e vomitou tudo o que bebeu. Está largado no colo da avó e não pega mais o copo.',
      opening: 'Doutor(a), ele ficou molinho demais lá fora! Não abre direito o olho, não quer nem o copo.',
      questions: {
        vomitos: 'Aqui na espera vomitou tudo o que eu dei, umas duas vezes.',
        diurese: 'Desde cedo a fralda tá seca, doutor(a).',
        sede: 'Agora ele nem pega o copo. Encosto na boquinha e ele vira o rosto.',
      },
      physical: {
        geral: 'Letárgico, hipotônico, desperta pouco ao estímulo. Chora sem lágrimas.',
        olhos: 'Olhos fundos, boca e língua muito secas.',
        prega: 'A prega cutânea desaparece muito lentamente (mais de 2 s).',
        pulso: 'Pulso fraco, difícil de palpar.',
      },
      reassess: 'pulso',
      diagnosis: {
        options: [
          { id: 'gea_c', label: 'Diarreia aguda com desidratação grave', kind: 'correct' },
          { id: 'gea_b', label: 'Diarreia aguda com desidratação (algum grau)', kind: 'plausible' },
          { id: 'disenteria', label: 'Disenteria bacteriana aguda (provável shigelose) com comprometimento do estado geral', kind: 'plausible' },
          { id: 'gea_a', label: 'Diarreia aguda sem desidratação', kind: 'clearly-wrong' },
          { id: 'invaginacao', label: 'Invaginação intestinal (intussuscepção)', kind: 'clearly-wrong' },
        ],
      },
      conduct: {
        options: [
          { id: 'plano_c', label: 'Plano C: soro fisiológico 0,9% EV, 30 mL/kg em 30 min e depois 70 mL/kg em 2 h 30 min, reavaliando sempre; depois manutenção e reposição, SRO quando beber e zinco. Suspender loperamida.', kind: 'correct' },
          // TODO(medical review): flagged harmful because oral rehydration in a lethargic child who cannot drink delays the IV
          // expansion that Plan C calls for; confirm.
          { id: 'plano_b', label: 'Plano B: TRO com SRO na unidade (50–100 mL/kg em 4–6 h), reavaliando o estado de hidratação; sonda nasogástrica se continuar desidratado e zinco por 10–14 dias. Suspender loperamida.', kind: 'plausible', harmful: true },
          { id: 'plano_c_atb', label: 'Plano C com soro fisiológico 0,9% EV em fases, reavaliando continuamente, e ceftriaxona IM pela gravidade do quadro; SRO quando conseguir beber e zinco por 10–14 dias. Suspender loperamida.', kind: 'plausible' },
          { id: 'loperamida', label: 'Manter loperamida para conter as perdas e oferecer SRO em pequenos goles na unidade, reavaliando em 4 h; acesso venoso só se recusar o soro ou continuar vomitando.', kind: 'clearly-wrong', harmful: true },
          { id: 'plano_a', label: 'Plano A: alta com SRO após cada evacuação e vômito, em pequenas quantidades e com frequência, zinco por 10–14 dias e retorno imediato se piorar ou surgir sangue nas fezes.', kind: 'clearly-wrong', harmful: true },
        ],
      },
      teaching: 'Sem reidratação, a perda continua e o quadro muda de classificação. Pela avaliação do estado de hidratação do Ministério da Saúde, dois ou mais sinais com pelo menos um dos destacados (letargia, hipotonia ou inconsciência; não conseguir beber; pulso fraco ou ausente) indicam desidratação grave: Plano C, por via venosa, no estabelecimento de saúde. A partir de 1 ano, a expansão é feita com soro fisiológico 0,9% ou Ringer lactato, 30 mL/kg em 30 minutos e depois 70 mL/kg em 2 horas e meia (10 mL/kg para começar em recém-nascidos e cardiopatas graves), reavaliando continuamente e acelerando a infusão se não houver melhora. Seguem a manutenção e a reposição em 24 horas. A SRO entra junto assim que a criança consegue beber, em geral 2 a 3 horas depois, e a via venosa só é suspensa quando a SRO basta para manter a hidratação. Antibiótico só se usa na diarreia com sangue e comprometimento do estado geral ou na cólera grave, e antidiarreicos não devem ser usados.',
      references: [
        'Brasil. Ministério da Saúde. Manejo do paciente com diarreia (cartaz/fluxograma Planos A, B e C). Brasília, 2023.',
      ],
    },
  },

  {
    id: 'peds-strep-pharyngitis',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs', 'upa', 'hospital'],
    difficulty: 1,
    patient: {
      name: 'Lucas Araújo', age: '8 anos', sex: 'M',
      look: { skin: '#c48c64', hair: '#2a1a12', shirt: '#ef476f', figure: 'm', build: 'child' },
      companion: { name: 'Cláudia (mãe)', look: { skin: '#c48c64', hair: '#3b2416', shirt: '#118ab2', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Dor de garganta e febre desde ontem.',
      priority: 'green',
      vitals: { FC: '112 bpm', FR: '20 irpm', Tax: '38,8 °C', SpO2: '99%', Peso: '26 kg' },
      note: '',
    },
    opening: 'Tá doendo pra engolir, tia… quer dizer, doutor(a).',
    questions: [
      { id: 'tosse', cat: 'HDA', q: 'Tem tosse ou nariz escorrendo?', a: '(mãe) Não, tosse nenhuma. Nariz também não.', key: true },
      { id: 'inicio', cat: 'HDA', q: 'Como começou?', a: '(mãe) Ontem à tarde, do nada. Febre, dor de cabeça e reclamou da barriga também.' },
      { id: 'vomito', cat: 'HDA', q: 'Vomitou? Consegue engolir líquidos?', a: '(mãe) Vomitou uma vez. Água ele toma, comida não quer.' },
      { id: 'contato', cat: 'Epidemiologia', q: 'Algum colega da escola com amigdalite?', a: '(Lucas) O Davi faltou a semana toda com dor de garganta.' },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a algum remédio?', a: '(mãe) Uma vez ele ficou com umas manchinhas tomando um xarope… mas o médico disse que era da virose.', key: true },
      { id: 'alergia_qual', cat: 'Antecedentes', q: 'Lembra qual remédio era? Já tomou amoxicilina depois disso?', a: '(mãe) Era xarope pra tosse. Amoxicilina ele já tomou duas vezes depois, sem problema nenhum.', requires: 'alergia', key: true },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinas em dia?', a: '(mãe) Tudo em dia, tomou o reforço da escola.' },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio?', a: '(mãe) Paracetamol. E dei uma pastilha de garganta que eu tinha.' },
      { id: 'respiracao', cat: 'Sinais de alarme', q: 'Está babando, com voz abafada ou dificuldade para abrir a boca?', a: '(mãe) Não, voz normal. Abre a boca normal.' },
    ],
    physical: [
      { id: 'oro', label: 'Oroscopia', finding: 'Amígdalas hipertrofiadas e hiperemiadas com exsudato branco-amarelado bilateral. Petéquias em palato. Úvula centrada.', key: true },
      { id: 'linfonodos', label: 'Linfonodos cervicais', finding: 'Linfonodos cervicais anteriores aumentados e dolorosos.', key: true },
      { id: 'abdome', label: 'Abdome', finding: 'Flácido, sem esplenomegalia.' },
      { id: 'pele', label: 'Pele', finding: 'Sem exantema.' },
    ],
    exams: {
      rapid_strep: { result: 'Positivo para antígeno de Streptococcus pyogenes (grupo A).', relevance: 'key' },
      cbc: { result: 'Leucócitos 16.400/mm³, neutrofilia.', relevance: 'unnecessary' },
      crp: { result: '64 mg/L', relevance: 'unnecessary' },
      rapid_covid: { result: 'Não reagente.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'strep', label: 'Faringoamigdalite estreptocócica (EBGA)', kind: 'correct' },
        { id: 'viral', label: 'Faringoamigdalite viral (adenovírus)', kind: 'plausible' },
        { id: 'mono', label: 'Mononucleose infecciosa (Epstein-Barr)', kind: 'plausible' },
        { id: 'herpangina', label: 'Herpangina (enterovírus, Coxsackie A)', kind: 'clearly-wrong' },
        { id: 'abscesso', label: 'Abscesso periamigdaliano (peritonsilar)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'amoxi10', label: 'Amoxicilina por 10 dias (ou penicilina G benzatina IM dose única) + analgesia.', kind: 'correct' },
        { id: 'azitro', label: 'Azitromicina por 5 dias, pela história de manchas com xarope, + analgesia.', kind: 'plausible' },
        { id: 'sintomaticos', label: 'Apenas sintomáticos: analgesia, antitérmico e hidratação, sem antibiótico.', kind: 'plausible' },
        { id: 'cortic', label: 'Corticoide oral por 3 dias para reduzir a dor e o edema da garganta, sem antibiótico.', kind: 'clearly-wrong' },
        { id: 'amoxi3', label: 'Amoxicilina por 3 dias, até a febre passar, + analgesia; suspender se melhorar.', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'Febre, exsudato amigdaliano, adenomegalia cervical anterior dolorosa e ausência de tosse em criança de 3–14 anos (McIsaac 5) sugerem estreptococo do grupo A; o teste rápido confirma. Penicilina/amoxicilina por 10 dias (ou benzatina dose única) previnem febre reumática. Macrolídeos ficam para alergia verdadeira a betalactâmicos. Uma reação cutânea durante virose, com uso posterior tolerado de amoxicilina, não é alergia.',
    references: [
      'Shulman ST, et al. Clinical Practice Guideline for the Diagnosis and Management of Group A Streptococcal Pharyngitis: 2012 Update by the IDSA. Clin Infect Dis. 2012;55(10):e86–e102.',
      'McIsaac WJ, et al. Empirical validation of guidelines for the management of pharyngitis in children and adults. JAMA. 2004;291(13):1587–1595.',
    ],
  },

  {
    id: 'peds-asthma',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs', 'upa', 'hospital'],
    difficulty: 2,
    patient: {
      name: 'Ana Clara Rocha', age: '7 anos', sex: 'F',
      look: { skin: '#6f4630', hair: '#140d08', shirt: '#8ecae6', figure: 'f', build: 'child' },
      companion: { name: 'Patrícia (mãe)', look: { skin: '#6f4630', hair: '#140d08', shirt: '#fb8500', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Falta de ar e chiado desde a madrugada.',
      priority: 'orange',
      // TODO(medical review): GINA 2024 Box 9-4 (children 6–11) puts FC above 120 and FR above 30 under "severe" and
      // says to grade by the worst feature, while the case teaches a moderate exacerbation (speech in phrases, SpO2 93%).
      // Found while writing the P1-07 path; confirm these vitals or lower them.
      vitals: { FC: '128 bpm', FR: '34 irpm', Tax: '37,2 °C', SpO2: '93%', Peso: '23 kg' },
      note: 'Asmática conhecida. Fala frases curtas.',
    },
    opening: '(mãe) Ela tem bronquite, doutor(a). Dei a bombinha mas não tá resolvendo como antes.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou essa crise?', a: '(mãe) Tava gripada há dois dias. Essa madrugada acordou chiando e tossindo.' },
      { id: 'bombinha', cat: 'Medicações', q: 'Qual bombinha usou? Quantas vezes?', a: '(mãe) A azulzinha. Dei umas… quatro vezes desde as três da manhã. Melhora um pouco e volta.', key: true },
      { id: 'espacador', cat: 'Medicações', q: 'Usa com espaçador?', a: '(mãe) Tinha uma garrafinha que a gente adaptava, mas rachou. Agora ela põe direto na boca.', requires: 'bombinha' },
      { id: 'controle', cat: 'Medicações', q: 'Usa alguma medicação todo dia, de manutenção?', a: '(mãe) Tinha uma marrom que era pra usar todo dia… acabou faz uns dois meses e eu não peguei mais no posto.', key: true },
      { id: 'crises', cat: 'Antecedentes', q: 'Quantas crises no último ano? Já internou ou foi para UTI?', a: '(mãe) Umas três idas na UPA. Internar só uma vez, com 4 anos. UTI nunca.', key: true },
      { id: 'cortic', cat: 'Medicações', q: 'Usou corticoide oral recentemente?', a: '(mãe) Faz uns quatro meses, na última crise.' },
      { id: 'gatilhos', cat: 'Hábitos', q: 'Tem mofo, fumante ou animais em casa?', a: '(mãe) O pai fuma… mas fuma lá fora. E o quarto tem um mofo no canto.' },
      { id: 'corpo_estranho', cat: 'Sinais de alarme', q: 'Engasgou com algo antes de começar?', a: '(mãe) Não, nada disso.' },
      { id: 'fala', cat: 'Sinais de alarme', q: 'Consegue falar? Está sonolenta ou agitada?', a: '(Ana Clara) Tá… difícil… falar muito.' },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a remédio?', a: '(mãe) Não.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Sibilos expiratórios difusos, tempo expiratório prolongado, tiragem intercostal. Murmúrio vesicular presente e simétrico.', key: true },
      { id: 'geral', label: 'Estado geral', finding: 'Alerta, prefere ficar sentada, fala frases curtas. Sem cianose.', key: true },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Taquicárdica, ritmo regular, sem sopros.' },
    ],
    exams: {
      chest_xray: { result: 'Hiperinsuflação pulmonar, sem consolidação ou pneumotórax.', relevance: 'unnecessary', note: 'Radiografia não é rotina na exacerbação típica sem suspeita de complicação.' },
      cbc: { result: 'Sem alterações relevantes.', relevance: 'unnecessary' },
      blood_gas: { result: 'pH 7,42 · pCO2 34 mmHg.', relevance: 'unnecessary' },
      rapid_covid: { result: 'Não reagente.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'asma_leve', label: 'Exacerbação leve de asma (gatilho: infecção viral recente)', kind: 'plausible' },
        { id: 'asma_mod', label: 'Exacerbação moderada de asma (má adesão ao controle)', kind: 'correct' },
        { id: 'asma_grave', label: 'Exacerbação grave de asma, ameaçadora à vida', kind: 'plausible' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana após quadro gripal', kind: 'clearly-wrong' },
        { id: 'ce', label: 'Aspiração de corpo estranho em via aérea', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'saba_cort', label: 'Salbutamol spray com espaçador a cada 20 min na 1ª hora, O2 para SpO2 94–98%, prednisolona oral; na alta, reiniciar corticoide inalatório, espaçador e plano de ação.', kind: 'correct' },
        { id: 'aminofilina', label: 'Aminofilina EV como primeira linha, hidrocortisona EV e O2 por cateter nasal; internar em enfermaria com salbutamol por nebulização a cada 4 h e reavaliar em 6 h.', kind: 'plausible' },
        { id: 'amoxi', label: 'Amoxicilina por 7 dias e xarope expectorante para a infecção que desencadeou a crise; salbutamol spray se precisar, retorno em 48 h e retirar o mofo do quarto.', kind: 'clearly-wrong' },
        { id: 'so_saba', label: 'Salbutamol spray direto na boca a cada 20 min na 1ª hora, sem oxigênio; na alta, salbutamol só quando precisar, sem corticoide oral nem inalatório e sem espaçador.', kind: 'plausible', harmful: true },
        { id: 'iot', label: 'Intubação orotraqueal imediata em sequência rápida, com sedação contínua e ventilação mecânica, sulfato de magnésio EV e transferência para a UTI pediátrica.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'Fala em frases, FR elevada, tiragem e SpO2 entre 90 e 95% caracterizam exacerbação moderada. Tratamento: beta-2 de curta ação por spray com espaçador (tão eficaz quanto nebulização), corticoide sistêmico precoce e oxigênio para SpO2 94–98%. A crise revela falta de controle: corticoide inalatório suspenso, técnica sem espaçador e exposição ao tabaco e mofo. Alta só com SABA, sem corticoide inalatório, aumenta o risco de novas crises graves.',
    references: [
      'Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention, 2024 update.',
      'Sociedade Brasileira de Pediatria. Asma: diagnóstico e tratamento na infância (Documento Científico). 2022.',
    ],
    // P1-07: a moderate exacerbation left without treatment becomes severe. Criteria and treatment from GINA 2024, chapter 9
    // (Box 9-4 severity for children 6–11 years; treatment in acute care settings).
    deterioration: {
      priority: 'red',
      vitals: { FC: '148 bpm', FR: '44 irpm', Tax: '37,2 °C', SpO2: '88%', Peso: '23 kg' },
      note: 'Na sala de espera, piorou da falta de ar mesmo com mais dois jatos da bombinha: está agitada, sentada inclinada para a frente e fala só palavras soltas.',
      opening: '(mãe) Doutor(a), ela piorou aqui fora! Dei a bombinha de novo e nem fez efeito.',
      questions: {
        bombinha: '(mãe) A azulzinha. Dei umas quatro vezes desde as três da manhã, e mais duas aqui na espera. Não tá adiantando nada.',
        fala: '(Ana Clara, entre uma respiração e outra) Não… consigo… (só diz palavras soltas)',
      },
      physical: {
        geral: 'Agitada, sentada inclinada para a frente, fala só palavras soltas. Responde e está orientada, sem sonolência. Sem cianose.',
        resp: 'Sibilos expiratórios difusos, tempo expiratório muito prolongado, tiragem intercostal e de fúrcula, com uso da musculatura acessória do pescoço. Murmúrio vesicular presente e simétrico.',
        cardio: 'Taquicárdica, ritmo regular, sem sopros.',
      },
      reassess: 'geral',
      diagnosis: {
        options: [
          { id: 'asma_grave', label: 'Exacerbação grave de asma', kind: 'correct' },
          { id: 'asma_mod', label: 'Exacerbação moderada de asma (má adesão ao controle)', kind: 'plausible' },
          { id: 'asma_risco', label: 'Asma com risco de vida (sonolência, confusão ou tórax silencioso)', kind: 'plausible' },
          { id: 'pneumonia', label: 'Pneumonia bacteriana após quadro gripal', kind: 'clearly-wrong' },
          { id: 'ce', label: 'Aspiração de corpo estranho em via aérea', kind: 'clearly-wrong' },
        ],
      },
      conduct: {
        options: [
          { id: 'saba_ipra', label: 'Salbutamol a cada 20 min na 1ª hora associado a ipratrópio, O2 para SpO2 94–98% e prednisolona oral 1–2 mg/kg (máx. 40 mg) já; reavaliar em 1 h: sem resposta, sulfato de magnésio EV e internar.', kind: 'correct' },
          { id: 'saba_cort', label: 'Salbutamol spray com espaçador a cada 20 min na 1ª hora, O2 para SpO2 94–98% e prednisolona oral; reavaliar em 1 h e, melhorando, alta com corticoide inalatório, espaçador e plano de ação.', kind: 'plausible' },
          // TODO(medical review): not flagged harmful, as in the case's own list; GINA 2024 does not recommend IV
          // aminophylline and reports severe, potentially fatal side effects. Confirm the flag in both lists.
          { id: 'aminofilina', label: 'Aminofilina EV como primeira linha, hidrocortisona EV e O2 por cateter nasal; internar em enfermaria com salbutamol por nebulização a cada 4 h e reavaliar em 6 h.', kind: 'plausible' },
          { id: 'sedacao', label: 'Midazolam para acalmar a agitação antes das inalações, salbutamol por nebulização a cada 4 h e prednisolona oral; reavaliar em 2 h.', kind: 'clearly-wrong', harmful: true },
          { id: 'iot', label: 'Intubação orotraqueal imediata em sequência rápida, com sedação contínua e ventilação mecânica, sulfato de magnésio EV e transferência para a UTI pediátrica.', kind: 'clearly-wrong', harmful: true },
        ],
      },
      teaching: 'Sem tratamento, a crise moderada pode se agravar na espera. Na criança de 6 a 11 anos, a GINA considera grave a crise com fala em palavras soltas, postura sentada inclinada para a frente, agitação, FR acima de 30, uso da musculatura acessória, FC acima de 120 e SpO2 abaixo de 90% em ar ambiente, valendo o pior achado; sonolência, confusão ou tórax silencioso indicam risco de vida e UTI. Na crise grave, ao beta-2 de curta ação repetido somam-se o brometo de ipratrópio (reservado às crises graves), oxigênio para SpO2 94–98% e corticoide sistêmico na primeira hora, por via oral sempre que possível. Sulfato de magnésio EV fica para quem não responde ao tratamento inicial. Aminofilina não é recomendada, pela baixa eficácia e pelos efeitos adversos graves, e sedativos devem ser evitados porque deprimem a respiração.',
      references: [
        'Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention, 2024 update.',
      ],
    },
  },

  {
    id: 'peds-febrile-uti-infant',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs', 'upa', 'hospital'],
    difficulty: 2,
    patient: {
      name: 'Helena Vitória', age: '8 meses', sex: 'F',
      look: { skin: '#d9a77f', hair: '#2b1b12', shirt: '#f2c14e', figure: 'f', build: 'infant' },
      companion: { name: 'Tainá (mãe)', look: { skin: '#d9a77f', hair: '#2b1b12', shirt: '#5aa9a3', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Febre há 2 dias, “sem gripe, sem nada”.',
      priority: 'yellow',
      vitals: { FC: '148 bpm', FR: '36 irpm', Tax: '39,1 °C', SpO2: '98%', Peso: '8,2 kg' },
      note: 'Lactente ativa no colo da mãe. Mãe trouxe um potinho com urina “colhida em casa”.',
    },
    opening: 'Doutor(a), ela tá com febre de 39 desde anteontem e eu não acho o motivo. Não tá tossindo, não tá com o nariz escorrendo… Já trouxe até o xixi dela, que eu colhi no saquinho que a vizinha me deu.',
    questions: [
      { id: 'febre', cat: 'HDA', q: 'Há quanto tempo está com febre? Até quanto chega?', a: '(mãe) Vai fazer dois dias inteiros. Chega em 39, 39 e meio. Baixa com dipirona e volta.', key: true },
      { id: 'foco', cat: 'HDA', q: 'Tem tosse, coriza, diarreia, manchas na pele, dor de ouvido?', a: '(mãe) Nada, nada. Só vomitou uma vez ontem e tá mais enjoadinha, chorona.', key: true },
      { id: 'urina', cat: 'HDA', q: 'Notou alguma diferença no xixi?', a: '(mãe) A fralda tá com um cheiro forte, diferente. E ela chora um pouco na hora que faz.' },
      { id: 'aceitacao', cat: 'Sinais de alarme', q: 'Está mamando e aceitando líquidos? Molhando a fralda?', a: '(mãe) Mama no peito normal e toma água. Comida ela tá recusando um pouco. Fralda molha sim, umas cinco por dia.', key: true },
      { id: 'estado', cat: 'Sinais de alarme', q: 'Quando a febre baixa, como ela fica? Muito sonolenta, molinha, gemendo?', a: '(mãe) Quando baixa a febre ela brinca, dá risada. Não fica molinha, não.' },
      { id: 'gestacao', cat: 'Antecedentes', q: 'Como foram a gravidez e o parto? Fez pré-natal?', a: '(mãe) Fiz tudo no posto. Nasceu de nove meses, parto normal, veio pra casa comigo.' },
      { id: 'usg_prenatal', cat: 'Antecedentes', q: 'Os ultrassons da gravidez mostraram alguma alteração nos rins do bebê?', a: '(mãe) Agora que você perguntou… no último ultrassom falaram que um rinzinho tava “um pouco dilatado”, mas que podia sumir sozinho. Depois que nasceu ninguém pediu pra olhar de novo.', requires: 'gestacao', key: true },
      { id: 'itu_previa', cat: 'Antecedentes', q: 'Já teve infecção de urina? Tomou antibiótico nos últimos três meses? Alguém na família com doença nos rins?', a: '(mãe) Nunca teve. Antibiótico nunca tomou. Na família, que eu saiba, ninguém.' },
      { id: 'vacinas', cat: 'Antecedentes', q: 'As vacinas estão em dia?', a: '(mãe, mostra a caderneta) Tudo em dia, tomou as de seis meses.' },
      { id: 'remedios', cat: 'Medicações', q: 'Deu algum remédio além da dipirona?', a: '(mãe) Só dipirona em gotas. Minha sogra queria dar um antibiótico que sobrou do primo, mas eu não deixei.' },
    ],
    physical: [
      { id: 'geral', label: 'Estado geral e hidratação', finding: 'Bom estado geral, ativa, reativa, sorri para o examinador. Corada, hidratada, fontanela anterior normotensa. TEC 2 s.', key: true },
      { id: 'orofaringe', label: 'Orofaringe e ouvidos', finding: 'Orofaringe sem hiperemia ou exsudato. Sem dor à mobilização do pavilhão auricular.' },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Eupneica, sem tiragem. Murmúrio vesicular presente e simétrico, sem ruídos adventícios.', key: true },
      { id: 'abdome', label: 'Abdome', finding: 'Flácido, sem massas palpáveis. Chora à palpação profunda do hipogástrio.' },
      { id: 'genitalia', label: 'Genitália', finding: 'Genitália feminina típica, sem hiperemia vulvar, sem secreção, sem sinéquia de pequenos lábios.' },
      { id: 'pele', label: 'Pele e meninges', finding: 'Sem exantema ou petéquias. Sem rigidez de nuca.' },
    ],
    exams: {
      urine_dipstick: { result: 'Amostra do saco coletor trazida pela mãe: esterase leucocitária ++, nitrito positivo.', relevance: 'useful', note: 'Saco coletor só serve para descartar ITU quando negativo. Positivo, precisa ser confirmado por coleta invasiva.' },
      urinalysis: { result: 'Urina colhida por cateterismo vesical: 40 leucócitos por campo, nitrito positivo, esterase leucocitária positiva, bactérias presentes.', relevance: 'key' },
      urine_culture: { result: 'Colhida por cateterismo vesical, antes do antibiótico. Resultado em 48–72 h.', relevance: 'key', note: 'Padrão-ouro. Por cateterismo, considera-se positiva acima de 1.000 UFC/mL.' },
      abdominal_us: { result: 'Ultrassonografia de rins e bexiga: dilatação leve da pelve renal esquerda. Bexiga sem alterações.', relevance: 'useful', note: 'A ultrassonografia é a avaliação inicial nos menores de 2 anos com pielonefrite.' },
      otoscopy: { result: 'Membranas timpânicas translúcidas, sem abaulamento.', relevance: 'neutral' },
      cbc: { result: 'Hb 11,2 g/dL · Leucócitos 16.400/mm³ com neutrofilia · Plaquetas 320.000/mm³.', relevance: 'neutral' },
      crp: { result: '58 mg/L.', relevance: 'neutral' },
      chest_xray: { result: 'Sem consolidações. Sem alterações.', relevance: 'unnecessary', note: 'Sem tosse, taquipneia ou alteração na ausculta, a radiografia não ajuda a achar o foco.' },
      csf: { result: 'Punção não realizada: lactente em bom estado geral, sem sinais meníngeos e com foco urinário identificado.', relevance: 'unnecessary' },
      rapid_covid: { result: 'Negativo.', relevance: 'unnecessary' },
      rapid_strep: { result: 'Negativo.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'itu_febril', label: 'Infecção do trato urinário febril (pielonefrite) do lactente', kind: 'correct' },
        { id: 'virose', label: 'Febre sem sinais localizatórios de provável origem viral', kind: 'plausible' },
        { id: 'oma', label: 'Otite média aguda com febre alta do lactente', kind: 'clearly-wrong' },
        { id: 'meningite', label: 'Meningite bacteriana (lactente com febre e vômito)', kind: 'clearly-wrong' },
        { id: 'contaminacao', label: 'Contaminação da amostra do saco coletor: sem infecção urinária', kind: 'plausible' },
      ],
    },
    conduct: {
      options: [
        { id: 'cultura_atb_vo', label: 'Sedimento e urocultura por cateterismo vesical antes do antibiótico; antibiótico oral com cobertura para E. coli (por exemplo, cefuroxima 30 mg/kg/dia) por 10 dias; reavaliar em 48–72 h com o antibiograma; ultrassonografia de rins e bexiga.', kind: 'correct' },
        { id: 'trata_saquinho', label: 'Antibiótico oral com cobertura para E. coli por 10 dias com base na urina do saco coletor, sem colher urocultura para não traumatizar a lactente; reavaliar em 48–72 h pela evolução clínica; ultrassonografia de rins e bexiga.', kind: 'plausible' },
        { id: 'nitrofurantoina', label: 'Sedimento e urocultura por cateterismo vesical antes do antibiótico; nitrofurantoína oral por 10 dias; reavaliar em 48–72 h com o antibiograma e ajustar se necessário; ultrassonografia de rins e bexiga pela dilatação vista no pré-natal.', kind: 'plausible', harmful: true },
        // TODO(medical review): P1-03 set `ucm` to harmful so it matches `antitermico`: both delay the antibiotic in a febrile
        // infant with probable pyelonephritis. Confirm both flags against SBP 2021 and AAP 2016.
        // TODO(medical review): tagged clearly wrong (P1-10) because the mother brought a positive dipstick and the fever has
        // no focus after 2 days, which calls for a catheter sample now; confirm it should not count as plausible.
        { id: 'antitermico', label: 'Dipirona se febre e retorno se a febre passar de 5 dias, sem colher urina agora; descartar a amostra do saco coletor e orientar hidratação e sinais de alarme (prostração, recusa alimentar, vômitos repetidos).', kind: 'clearly-wrong', harmful: true },
        { id: 'ucm', label: 'Colher urocultura por cateterismo vesical, solicitar uretrocistografia miccional de imediato e aguardar o resultado para iniciar o antibiótico; ultrassonografia de rins e bexiga e reavaliação em 48–72 h.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'Todo lactente com febre sem foco aparente há mais de 24 horas deve ter ITU investigada. Na criança sem controle esfincteriano a urina é colhida por cateterismo vesical ou punção suprapúbica: o saco coletor só serve para descartar o diagnóstico quando negativo e, se positivo, o exame precisa ser repetido por método invasivo. A urocultura é o padrão-ouro e deve ser colhida antes do antibiótico. Acima de 3 meses, em bom estado geral, a via preferencial é a oral, cobrindo E. coli conforme a sensibilidade local, por 10 dias na ITU febril, com revisão em 48–72 h pelo antibiograma. Nitrofurantoína não atinge concentração suficiente no parênquima renal e é contraindicada na presença de febre. Internação fica para menores de 2 meses, pacientes criticamente doentes ou com risco de não adesão. Nos menores de 2 anos com pielonefrite, a ultrassonografia de rins e bexiga é a avaliação inicial; aqui a dilatação vista no pré-natal reforça a indicação.',
    references: [
      'Sociedade Brasileira de Pediatria. Departamento Científico de Nefrologia. Infecção do Trato Urinário em Pediatria – Existe consenso entre os consensos? – Atualização 2021. Documento Científico nº 7, 22 de setembro de 2021.',
      'American Academy of Pediatrics, Subcommittee on Urinary Tract Infection. Reaffirmation of AAP Clinical Practice Guideline: The Diagnosis and Management of the Initial Urinary Tract Infection in Febrile Infants and Young Children 2–24 Months of Age. Pediatrics. 2016;138(6):e20163026.',
    ],
  },

  {
    id: 'peds-anaphylaxis',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['upa', 'hospital'],
    difficulty: 2,
    timeCritical: { minutes: 25, reason: 'Na anafilaxia, a adrenalina intramuscular é a droga de primeira linha e deve ser aplicada imediatamente: a prescrição precoce é essencial para reverter o quadro.' },
    patient: {
      name: 'Miguel Santos', age: '6 anos', sex: 'M',
      look: { skin: '#a8714f', hair: '#1d1410', shirt: '#e85d75', figure: 'm', build: 'child' },
      companion: { name: 'Patrícia (mãe)', look: { skin: '#a8714f', hair: '#1d1410', shirt: '#f2c14e', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: '“Empolou todo”, boca inchada e tosse depois do almoço.',
      priority: 'red',
      vitals: { FC: '142 bpm', FR: '36 irpm', PA: '88/52 mmHg', Tax: '36,6 °C', SpO2: '91%', Peso: '22 kg' },
      note: 'Chegou no colo da mãe, coçando o corpo todo. Vomitou na recepção.',
    },
    opening: '(mãe) Doutor(a), ele tava no aniversário do primo, comeu e começou a se coçar. Dei o antialérgico que eu tinha na bolsa e só piorou, agora tá com essa tosse e a boca desse tamanho!',
    questions: [
      { id: 'tempo', cat: 'HDA', q: 'Quanto tempo depois de comer isso começou? Como evoluiu?', a: '(mãe) Uns quinze minutos. Primeiro coçou a boca, depois empolou o pescoço, a barriga… aí inchou o beiço, começou a tossir e vomitou duas vezes. Tudo em menos de uma hora.', key: true },
      { id: 'alimento', cat: 'HDA', q: 'O que ele comeu? Tinha alguma coisa que ele nunca tinha comido?', a: '(mãe) Arroz, salgadinho, bolo… e vatapá. Camarão ele nunca tinha comido, lá em casa ninguém faz.' },
      { id: 'respiracao', cat: 'Sinais de alarme', q: 'Ele reclamou de falta de ar, aperto na garganta, voz diferente?', a: '(Miguel, rouco) Minha garganta tá apertando… (mãe) A voz dele não é assim, não.', key: true },
      { id: 'remedio', cat: 'Medicações', q: 'Que remédio a senhora deu?', a: '(mãe) O antialérgico, aquele xarope que todo mundo tem.' },
      { id: 'remedio_qual', cat: 'Medicações', q: 'Qual o nome do xarope e há quanto tempo deu?', a: '(mãe, procura na bolsa) Esse: dexclorfeniramina. Dei uma colher faz uns quarenta minutos e fiquei esperando fazer efeito. Não fez.', requires: 'remedio' },
      { id: 'asma', cat: 'Antecedentes', q: 'Ele tem asma, bronquite, usa bombinha?', a: '(mãe) Tem bronquite. Usa a bombinha azul quando ataca. A outra, a de todo dia, acabou e eu não peguei mais.', key: true },
      { id: 'alergias', cat: 'Antecedentes', q: 'Já teve alguma reação alérgica antes? A remédio, comida, picada?', a: '(mãe) Uma vez empolou com um peixe, mas passou sozinho. Nunca foi assim.' },
      { id: 'picada', cat: 'HDA', q: 'Foi picado por abelha, formiga? Tomou algum remédio hoje antes disso?', a: '(mãe) Não. Remédio hoje só o xarope, depois que começou.' },
    ],
    physical: [
      { id: 'pele', label: 'Pele e mucosas', finding: 'Urticária generalizada em tronco, pescoço e membros. Angioedema de lábios e pálpebras.', key: true },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Rouquidão, tosse seca repetida. Tiragem intercostal, sibilos difusos bilaterais. SpO2 91% em ar ambiente.', key: true },
      { id: 'cardio', label: 'Cardiovascular e perfusão', finding: 'Taquicárdico, bulhas normofonéticas. Pulsos cheios, TEC 2 s.' },
      { id: 'abdome', label: 'Abdome', finding: 'Dor em cólica difusa, sem defesa. Ruídos hidroaéreos aumentados.' },
      { id: 'neuro', label: 'Neurológico', finding: 'Alerta, assustado, responde às perguntas.' },
    ],
    exams: {
      capillary_glucose: { result: '96 mg/dL.', relevance: 'neutral' },
      ecg: { result: 'Taquicardia sinusal.', relevance: 'neutral' },
      chest_xray: { result: 'Hiperinsuflação pulmonar discreta, sem consolidações.', relevance: 'unnecessary', note: 'O diagnóstico de anafilaxia é clínico. Nenhum exame deve atrasar a adrenalina.' },
      cbc: { result: 'Hb 12,4 g/dL · Leucócitos 9.800/mm³ · Plaquetas 280.000/mm³.', relevance: 'unnecessary' },
      crp: { result: '3 mg/L.', relevance: 'unnecessary' },
      blood_gas: { result: 'Gasometria venosa: pH 7,36 · pCO2 38 mmHg · HCO3 21 mEq/L.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'anafilaxia', label: 'Anafilaxia (provável desencadeante alimentar: camarão)', kind: 'correct' },
        { id: 'urticaria', label: 'Urticária aguda generalizada com angioedema (camarão)', kind: 'plausible' },
        // TODO(medical review): `asma` here and `so_salbutamol` below are tagged clearly wrong because generalized urticaria,
        // angioedema and vomiting minutes after a new food are not asthma; the wheeze in a known asthmatic makes them tempting,
        // so confirm neither should count as plausible.
        { id: 'asma', label: 'Exacerbação grave de asma (sem corticoide inalatório)', kind: 'clearly-wrong' },
        { id: 'escombroidismo', label: 'Intoxicação alimentar por histamina (escombroidismo)', kind: 'plausible' },
        { id: 'corpo_estranho', label: 'Aspiração de corpo estranho (alimento na festa)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'adrenalina_im', label: 'Adrenalina 1:1000 0,01 mg/kg IM na face anterolateral da coxa (máx. 0,3 mg), repetindo a cada 5–15 min se necessário; decúbito dorsal com membros inferiores elevados, oxigênio, acesso venoso, salbutamol inalatório; observação por 24–48 h.', kind: 'correct' },
        { id: 'antih1_corticoide', label: 'Anti-histamínico H1 e corticosteroide EV agora, oxigênio, acesso venoso e salbutamol inalatório; reavaliar em 1 hora e reservar a adrenalina IM para queda da pressão arterial; observação por 6–8 h e alta com anti-histamínico oral.', kind: 'plausible', harmful: true },
        { id: 'so_salbutamol', label: 'Tratar como crise de asma: salbutamol inalatório com espaçador a cada 20 min na 1ª hora, corticosteroide oral e oxigênio, com a criança sentada para respirar melhor; anti-histamínico oral para a urticária; alta após 4 h se a ausculta normalizar.', kind: 'clearly-wrong', harmful: true },
        { id: 'adrenalina_ev', label: 'Adrenalina 1:1000 0,01 mg/kg (máx. 0,3 mg) sem diluir, em bolus endovenoso, para efeito mais rápido, repetindo a cada 5–15 min se necessário; decúbito dorsal com membros inferiores elevados, oxigênio, monitorização cardíaca; observação por 24–48 h.', kind: 'clearly-wrong', harmful: true },
        { id: 'alta_rapida', label: 'Adrenalina 1:1000 0,01 mg/kg IM na face anterolateral da coxa (máx. 0,3 mg), oxigênio e salbutamol inalatório; alta assim que a urticária melhorar, em cerca de 2 horas, com anti-histamínico oral e encaminhamento ao alergista.', kind: 'plausible', harmful: true },
      ],
    },
    // TODO(medical review): the SBP guide was updated in 2021 (diagnostic criteria went from three to two); the 2021 PDF
    // could not be retrieved, so doses and observation times here follow the 2016 edition. Check them against 2021.
    teaching: 'Pele (urticária, angioedema) somada a comprometimento respiratório e gastrintestinal, minutos após a exposição a um alérgeno provável, é anafilaxia: não é preciso hipotensão para o diagnóstico, que é clínico. A adrenalina é a droga de primeira linha: 0,01 mg/kg da solução 1:1000, intramuscular, na face anterolateral da coxa, máximo de 0,3 mg na criança, repetida a cada 5–15 minutos se necessário. Anti-histamínicos são de segunda linha e os corticosteroides têm pouca ou nenhuma ação no tratamento agudo; nenhum dos dois substitui a adrenalina. A via endovenosa, em diluições de 1:10.000 ou 1:100.000, fica restrita à parada cardiorrespiratória ou à hipotensão profunda que não respondeu a volume e a doses IM repetidas. O paciente fica em decúbito dorsal com membros inferiores elevados: levantar-se ou sentar-se subitamente está associado a desfechos fatais. Reações bifásicas ocorrem em até 10% dos casos, 8 a 12 horas depois, por isso a observação mínima é de 6–8 horas nos casos leves e de 24–48 horas nos graves, como este, com comprometimento respiratório e hipoxemia. Asma mal controlada aumenta o risco de reação fatal. Na alta: plano de ação por escrito, orientação sobre adrenalina autoinjetável e encaminhamento ao alergista.',
    references: [
      'Sociedade Brasileira de Pediatria. Departamento Científico de Alergia. Anafilaxia. Guia Prático de Atualização nº 1, outubro de 2016.',
    ],
  },

  {
    id: 'peds-minor-head-trauma-pecarn',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['upa', 'hospital'],
    difficulty: 2,
    patient: {
      name: 'Pedro Henrique', age: '4 anos', sex: 'M',
      look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#3fa34d', figure: 'm', build: 'child' },
      companion: { name: 'Camila (mãe)', look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#8d6cab', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Caiu no parquinho e bateu a cabeça há 1 hora. “Galo” na testa.',
      priority: 'yellow',
      vitals: { FC: '104 bpm', FR: '24 irpm', PA: '96/58 mmHg', Tax: '36,5 °C', SpO2: '99%', Glasgow: '15', Peso: '17 kg' },
      note: 'Entrou andando, comendo biscoito. Mãe muito ansiosa, pede “uma tomografia”.',
    },
    opening: '(mãe) Doutor(a), ele bateu a cabeça com força, olha o tamanho desse galo! Eu quero fazer uma tomografia pra ter certeza de que não deu nada por dentro.',
    questions: [
      { id: 'mecanismo', cat: 'HDA', q: 'Como foi a queda? De que altura?', a: '(mãe) Caiu do escorregador da pracinha. Diz que foi lá de cima.', key: true },
      { id: 'testemunha', cat: 'HDA', q: 'A senhora viu a queda? Quem estava com ele?', a: '(mãe) Eu não, tava no trabalho. Quem tava era minha mãe. (liga para a avó, no viva-voz) (avó) Ele escorregou do degrau do meio, minha filha, um metro do chão no máximo. Caiu na areia, bateu a testa na beirada de madeira.', requires: 'mecanismo', key: true },
      { id: 'consciencia', cat: 'Sinais de alarme', q: 'Ele desmaiou? Chorou na hora?', a: '(avó, no viva-voz) Chorou na mesma hora, um berro. Não desmaiou, não ficou parado. Levantou sozinho.', requires: 'testemunha', key: true },
      { id: 'vomitos', cat: 'Sinais de alarme', q: 'Vomitou depois da queda?', a: '(mãe) Não vomitou nenhuma vez. Comeu um biscoito no caminho.', key: true },
      { id: 'cefaleia', cat: 'Sinais de alarme', q: 'Pedro, sua cabeça está doendo? Onde?', a: '(Pedro, aponta o galo) Só aqui, quando aperta.', key: true },
      { id: 'comportamento', cat: 'Sinais de alarme', q: 'Ele está diferente do normal? Mais sonolento, confuso, irritado?', a: '(mãe) Tá normal. Veio o caminho todo perguntando se ia ganhar adesivo.', key: true },
      { id: 'convulsao', cat: 'Sinais de alarme', q: 'Teve convulsão? Saiu sangue ou líquido claro pelo nariz ou pelo ouvido?', a: '(mãe) Não, nada disso.' },
      { id: 'antecedentes', cat: 'Antecedentes', q: 'Ele tem alguma doença, problema de coagulação, usa algum remédio?', a: '(mãe) É saudável. Não toma nada.' },
      { id: 'remedios', cat: 'Medicações', q: 'Deu algum remédio depois da queda?', a: '(mãe) A avó botou gelo e passou uma pomada. Remédio pela boca, não.' },
    ],
    physical: [
      { id: 'neuro', label: 'Neurológico', finding: 'Glasgow 15. Alerta, conversa, obedece comandos, brinca com o estetoscópio. Pupilas isocóricas e fotorreagentes. Força simétrica, marcha normal.', key: true },
      { id: 'cranio', label: 'Crânio e couro cabeludo', finding: 'Hematoma subgaleal frontal de 3 cm, doloroso. Sem afundamento, sem crepitação, sem degrau ósseo palpável.', key: true },
      { id: 'base', label: 'Sinais de fratura de base de crânio', finding: 'Sem equimose periorbitária ou retroauricular. Sem saída de sangue ou líquor pelo nariz ou pelos ouvidos.', key: true },
      { id: 'cervical', label: 'Coluna cervical', finding: 'Sem dor à palpação, mobilidade ativa completa e indolor.' },
      { id: 'corpo', label: 'Tronco e membros', finding: 'Escoriação em joelho direito. Sem outras lesões. Sem marcas em estágios diferentes de evolução.' },
    ],
    exams: {
      otoscopy: { result: 'Membranas timpânicas íntegras, sem hemotímpano.', relevance: 'useful' },
      head_ct: { result: 'Sem fratura, sem sangramento intracraniano.', relevance: 'unnecessary', note: 'Criança sem nenhum preditor da regra PECARN: a TC expõe à radiação ionizante sem benefício.' },
      cbc: { result: 'Hb 12,6 g/dL · Leucócitos 8.900/mm³ · Plaquetas 310.000/mm³.', relevance: 'unnecessary' },
      electrolytes: { result: 'Na 138 mEq/L · K 4,3 mEq/L · Cl 103 mEq/L.', relevance: 'unnecessary' },
      capillary_glucose: { result: '92 mg/dL.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'tce_baixo_risco', label: 'Traumatismo cranioencefálico leve, de muito baixo risco para lesão intracraniana clinicamente importante (regra PECARN)', kind: 'correct' },
        { id: 'fratura_base', label: 'TCE leve com suspeita de fratura de base de crânio pelo hematoma frontal, com indicação de tomografia', kind: 'plausible' },
        { id: 'hematoma', label: 'Hematoma intracraniano pós-traumático (epidural ou subdural) sob o hematoma de couro cabeludo', kind: 'clearly-wrong' },
        { id: 'tce_moderado', label: 'Traumatismo cranioencefálico moderado, com alto risco de lesão intracraniana e indicação de tomografia', kind: 'clearly-wrong' },
        { id: 'concussao_tc', label: 'TCE leve de risco intermediário pela regra PECARN (mecanismo grave: queda do escorregador), entre tomografia e observação', kind: 'plausible' },
      ],
    },
    conduct: {
      options: [
        { id: 'alta_orientada', label: 'Não solicitar tomografia; alta com um adulto responsável observando nas primeiras 24–48 h e orientação por escrito dos sinais de retorno, como vômitos repetidos, sonolência excessiva, confusão, convulsão ou sangue pelo nariz ou ouvido.', kind: 'correct' },
        { id: 'tc', label: 'Tomografia de crânio sem contraste agora, para tranquilizar a família e documentar a ausência de lesão; se normal, alta com um adulto responsável observando nas primeiras 24–48 h e orientação por escrito dos sinais de retorno.', kind: 'plausible', harmful: true },
        { id: 'internar', label: 'Internar por 48 h para observação neurológica a cada 2 h pelo mecanismo da queda, com analgesia e sem tomografia; alta somente após 48 h sem vômitos, sonolência, confusão ou alteração no exame neurológico.', kind: 'plausible' },
        // TODO(medical review): `alta_sem_orientacao` (discharge with no observer and no return guidance) is not flagged harmful.
        // P1-03 left the flag as it was; decide whether it should be.
        { id: 'alta_sem_orientacao', label: 'Alta imediata sem tomografia: “foi só um galo”; gelo e analgésico em casa, sem necessidade de um adulto observando nas próximas horas nem de orientação por escrito sobre sinais de retorno, pois o exame está normal.', kind: 'clearly-wrong' },
        { id: 'neurocirurgia', label: 'Solicitar avaliação da neurocirurgia pelo tamanho do hematoma frontal e manter em jejum, com cabeceira elevada a 30° e monitorização neurológica, deixando para o neurocirurgião a decisão sobre a tomografia de crânio e a alta.', kind: 'clearly-wrong' },
      ],
    },
    // TODO(medical review): no Brazilian clinical guideline was confirmed for this case. The SBP page cited is family-facing
    // guidance (it gives the 1.5 m fall threshold for children over 2 and the return signs). The PECARN predictors come from
    // the abstract of the 2009 Lancet paper; the full paper's definition of "severe mechanism" was not read.
    teaching: 'A regra PECARN identifica crianças com Glasgow 14–15 e risco muito baixo de lesão intracraniana clinicamente importante, nas quais a tomografia pode ser rotineiramente dispensada. A partir dos 2 anos, os seis preditores são: estado mental normal, sem perda de consciência, sem vômitos, mecanismo de trauma não grave, sem sinais de fratura de base de crânio e sem cefaleia intensa. Com todos presentes, o valor preditivo negativo foi de 99,95% na validação. Pedro preenche os seis: queda de cerca de 1 metro (a SBP considera mecanismo de risco a queda acima de 1,5 m nos maiores de 2 anos), chorou na hora, não vomitou, exame neurológico normal. A tomografia de crânio expõe a criança à radiação ionizante, com risco de malignidade induzida, e não deve ser pedida para tranquilizar a família. O hematoma frontal isolado não muda a decisão. As primeiras 24 a 48 horas são as mais críticas: a alta exige um adulto capaz de observar e orientação clara dos sinais de retorno: vômitos repetidos, sonolência excessiva, confusão, convulsão, fraqueza, sangue ou líquido claro pelo nariz ou ouvido.',
    references: [
      'Kuppermann N, Holmes JF, Dayan PS, et al. Identification of children at very low risk of clinically-important brain injuries after head trauma: a prospective cohort study. Lancet. 2009;374(9696):1160–1170.',
      'Sociedade Brasileira de Pediatria. Departamento Científico de Emergência Pediátrica. Traumatismo cranioencefálico leve na infância. Pediatria para Famílias, atualizado em outubro de 2025.',
    ],
  },

  {
    id: 'peds-cap-outpatient',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs'],
    difficulty: 1,
    patient: {
      name: 'Davi Lucas Souza', age: '2 anos', sex: 'M',
      look: { skin: '#b07a52', hair: '#1f140e', shirt: '#ffd166', figure: 'm', build: 'child' },
      companion: { name: 'Patrícia (mãe)', look: { skin: '#b07a52', hair: '#2a1a12', shirt: '#06d6a0', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Tosse e febre há 3 dias.',
      priority: 'green',
      vitals: { FC: '132 bpm', FR: '46 irpm', Tax: '38,5 °C', SpO2: '95%', Peso: '12 kg' },
      note: '',
    },
    opening: '(mãe) Ele tá com essa tosse e uma febre que não passa, doutor(a). Hoje achei ele respirando rapidinho.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou?', a: '(mãe) Começou com o nariz escorrendo. Faz três dias que veio a febre, e a tosse foi piorando.', key: true },
      { id: 'bebe', cat: 'Sinais de alarme', q: 'Ele consegue beber e mamar? Vomita tudo o que come?', a: '(mãe) Come pouquinho, mas água e leite ele toma. Não vomitou.', key: true },
      { id: 'consciencia', cat: 'Sinais de alarme', q: 'Teve convulsão, ficou molinho ou difícil de acordar?', a: '(mãe) Não. Fica mais quietinho quando a febre sobe; depois do remédio volta a brincar.', key: true },
      { id: 'chiado', cat: 'HDA', q: 'Ouviu chiado no peito?', a: '(mãe) Chiado não. É uma tosse mais carregada.', key: true },
      { id: 'chiado_antes', cat: 'Antecedentes', q: 'Ele já teve chiado antes ou já usou bombinha?', a: '(mãe) Nunca. Nunca precisou de bombinha nem de nebulização.', requires: 'chiado', key: true },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinas em dia?', a: '(mãe) Tudo em dia, tomou todas da caderneta.' },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio?', a: '(mãe) Dipirona quando tem febre. A vizinha falou pra dar um xarope de mel, dei ontem.' },
      { id: 'creche', cat: 'Epidemiologia', q: 'Vai à creche? Alguém doente em casa?', a: '(mãe) Vai à creche. Lá tem um monte de criança gripada.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'FR 46 irpm contada em 1 minuto, com a criança calma. Sem tiragem subcostal, sem batimento de asa nasal, sem gemência, sem estridor. Estertores crepitantes em base direita. Sem sibilos.', key: true },
      { id: 'geral', label: 'Estado geral', finding: 'Febril e um pouco abatido, mas acordado e interagindo com a mãe. Corado.', key: true },
      { id: 'hidratacao', label: 'Hidratação', finding: 'Mucosas úmidas, TEC < 2 s.' },
      { id: 'oro', label: 'Oroscopia', finding: 'Orofaringe levemente hiperemiada, sem exsudato.' },
      { id: 'nariz', label: 'Vias aéreas superiores', finding: 'Rinorreia hialina.' },
    ],
    exams: {
      cbc: { result: 'Leucócitos 15.200/mm³, neutrofilia.', relevance: 'unnecessary', note: 'Exames laboratoriais não são rotina na pneumonia tratada em casa.' },
      crp: { result: '48 mg/L.', relevance: 'unnecessary' },
      rapid_covid: { result: 'Não reagente.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'pac', label: 'Pneumonia adquirida na comunidade, sem sinais de gravidade', kind: 'correct' },
        { id: 'pac_grave', label: 'Pneumonia grave ou doença muito grave', kind: 'plausible' },
        { id: 'sibilancia', label: 'Sibilância desencadeada por vírus (broncoespasmo agudo)', kind: 'plausible' },
        { id: 'resfriado', label: 'Resfriado comum, sem pneumonia', kind: 'clearly-wrong' },
        { id: 'crupe', label: 'Laringotraqueobronquite viral (crupe)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'amoxi', label: 'Amoxicilina oral 50 mg/kg/dia de 12/12 h por 7 dias em casa; orientar sinais de piora e retorno em 48–72 h.', kind: 'correct' },
        { id: 'internar', label: 'Encaminhar ao hospital para internação e ampicilina intravenosa, com oxigênio se a saturação cair no transporte.', kind: 'plausible' },
        { id: 'azitro', label: 'Azitromicina oral por 5 dias para cobrir germes atípicos; orientar sinais de piora e retorno em 48–72 h.', kind: 'plausible' },
        { id: 'sintomaticos', label: 'Sem antibiótico: lavagem nasal, antitérmico e hidratação; voltar em 5 dias se não melhorar.', kind: 'clearly-wrong' },
        { id: 'salbu', label: 'Salbutamol inalatório com espaçador e prednisolona oral por 5 dias, sem antibiótico; reavaliar em 48 h.', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'Pelo AIDPI, a criança de 1 a 5 anos com tosse e frequência respiratória de 40 ou mais por minuto, sem tiragem subcostal, estridor em repouso ou sinal geral de perigo (não consegue beber, vomita tudo, convulsão, letargia, TEC > 2 s, batimento de asa nasal ou gemência), tem pneumonia e é tratada em casa; tiragem, estridor em repouso ou sinal de perigo classificam pneumonia grave, com referência urgente ao hospital. Sibilância deve ser avaliada e tratada antes de classificar. A amoxicilina oral é a primeira escolha de 2 meses a 5 anos, 50 mg/kg/dia, por 7 dias, como recomendam o AIDPI e as diretrizes nacionais citadas pela SBP. Na criança tratada em casa, radiografia de tórax e exames laboratoriais não são rotina, e a reavaliação é em 48–72 h, ou antes se piorar. A internação é indicada com SpO2 < 92%, desidratação ou incapacidade de se alimentar, FR > 50 irpm acima de 12 meses, ou gemência, batimento de asa nasal e retrações.',
    references: [
      'Brasil. Ministério da Saúde; Organização Pan-Americana da Saúde; Fundo das Nações Unidas para a Infância. Manual AIDPI Criança: 2 meses a 5 anos. Brasília: Ministério da Saúde; 2017.',
      'Sociedade Brasileira de Pediatria. Departamento Científico de Pneumologia. Abordagem diagnóstica e terapêutica das pneumonias adquiridas na comunidade não complicadas. Documento Científico nº 8, fevereiro de 2022 (atualização julho de 2022).',
      'World Health Organization. Revised WHO classification and treatment of pneumonia in children at health facilities: evidence summaries. Geneva: WHO; 2014.',
    ],
  },

  {
    id: 'peds-impetigo',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['ubs'],
    difficulty: 1,
    patient: {
      name: 'Sofia Ribeiro', age: '5 anos', sex: 'F',
      look: { skin: '#e8c3a0', hair: '#6b3e1f', shirt: '#c77dff', figure: 'f', build: 'child' },
      companion: { name: 'Marcos (pai)', look: { skin: '#e0b48e', hair: '#3b2416', shirt: '#577590', figure: 'm', build: 'adult' } },
    },
    triage: {
      complaint: 'Feridas com casca em volta do nariz há 4 dias.',
      priority: 'green',
      vitals: { FC: '96 bpm', FR: '22 irpm', Tax: '36,6 °C', SpO2: '99%', Peso: '19 kg' },
      note: '',
    },
    opening: '(pai) Apareceram umas feridinhas no rosto dela que viraram essa casca amarela. A escola pediu pra trazer no médico.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começaram as feridas?', a: '(pai) Começou com umas bolinhas vermelhas perto do nariz, que viraram bolhinhas de pus e estouraram. Aí ficou essa casca.', key: true },
      { id: 'coceira', cat: 'HDA', q: 'Coça ou dói?', a: '(Sofia) Coça muito. (pai) Ela fica cutucando.' },
      { id: 'febre', cat: 'Sinais de alarme', q: 'Teve febre ou ficou abatida?', a: '(pai) Febre nenhuma. Está brincando normal.', key: true },
      { id: 'outros', cat: 'Epidemiologia', q: 'Mais alguém em casa ou na escola com feridas assim?', a: '(pai) Em casa ninguém. Da escola eu não sei dizer.', key: true },
      { id: 'outros_escola', cat: 'Epidemiologia', q: 'A escola avisou de outras crianças com feridas iguais?', a: '(pai) Não. O bilhete era só sobre ela; a professora disse que é a única da turma.', requires: 'outros', key: true },
      { id: 'pele_antes', cat: 'Antecedentes', q: 'Ela tem alergia de pele, pele seca, ou já teve feridas assim antes?', a: '(pai) Nunca teve. A pele dela é boa, sem alergia. É a primeira vez.', key: true },
      { id: 'meds', cat: 'Medicações', q: 'Passou alguma coisa nas feridas?', a: '(pai) Passei pasta d’água e um pouco de pomada de assadura do irmão.' },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a algum remédio?', a: '(pai) Não que a gente saiba.' },
    ],
    physical: [
      { id: 'pele', label: 'Pele', finding: 'Quatro lesões na asa nasal direita e no lábio superior, até 1,5 cm, com crostas amarelo-mel sobre base eritematosa; uma erosão rasa e crostosa. Sem bolhas, sem vesículas agrupadas. Sem lesões em outras áreas.', key: true },
      { id: 'oro', label: 'Oroscopia', finding: 'Mucosa oral sem vesículas ou úlceras.' },
      { id: 'linfonodos', label: 'Linfonodos cervicais', finding: 'Linfonodo submandibular direito pequeno, móvel, pouco doloroso.' },
      { id: 'geral', label: 'Estado geral', finding: 'Bom estado geral, ativa, afebril.' },
    ],
    exams: {
      cbc: { result: 'Leucócitos 8.900/mm³, sem desvio.', relevance: 'unnecessary' },
      crp: { result: '3 mg/L.', relevance: 'unnecessary' },
      rapid_strep: { result: 'Negativo.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'impetigo', label: 'Impetigo não bolhoso localizado', kind: 'correct' },
        { id: 'herpes', label: 'Herpes simples labial', kind: 'plausible' },
        { id: 'eczema', label: 'Dermatite atópica com infecção secundária', kind: 'plausible' },
        { id: 'varicela', label: 'Varicela (catapora)', kind: 'clearly-wrong' },
        { id: 'escabiose', label: 'Escabiose com escoriações', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'mupirocina', label: 'Mupirocina tópica nas lesões 2 vezes ao dia por 5 dias, sem antibiótico oral.', kind: 'correct' },
        { id: 'cefalexina', label: 'Cefalexina oral por 7 dias, para não espalhar na escola, sem tratamento tópico.', kind: 'plausible' },
        { id: 'cultura', label: 'Colher cultura da secreção e aguardar o resultado para escolher o antibiótico.', kind: 'plausible' },
        { id: 'corticoide', label: 'Pomada de corticoide nas lesões 2 vezes ao dia por 7 dias, para aliviar a coceira.', kind: 'clearly-wrong' },
        { id: 'aciclovir', label: 'Aciclovir oral por 5 dias e compressas frias nas lesões até as crostas caírem.', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'O impetigo começa como pápulas eritematosas que evoluem para vesículas e pústulas; elas se rompem, e a secreção seca forma crostas cor de mel sobre base eritematosa. A forma não bolhosa é causada por estreptococo beta-hemolítico, Staphylococcus aureus ou ambos. No caso típico, é razoável tratar sem cultura. Com poucas lesões, a IDSA recomenda mupirocina ou retapamulina tópica 2 vezes ao dia por 5 dias, tão eficazes quanto o antibiótico oral. O tratamento oral, por 7 dias com droga ativa contra S. aureus (como cefalexina), fica para lesões numerosas ou surtos que atingem várias pessoas, para reduzir a transmissão.',
    references: [
      'Stevens DL, Bisno AL, Chambers HF, et al. Practice guidelines for the diagnosis and management of skin and soft tissue infections: 2014 update by the Infectious Diseases Society of America. Clin Infect Dis. 2014;59(2):e10–e52.',
    ],
  },

  {
    id: 'peds-croup',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['upa'],
    difficulty: 2,
    patient: {
      name: 'Arthur Mendes', age: '2 anos', sex: 'M',
      look: { skin: '#f0d0b0', hair: '#8a5a2b', shirt: '#4cc9f0', figure: 'm', build: 'child' },
      companion: { name: 'Larissa (mãe)', look: { skin: '#f0d0b0', hair: '#5a3a1a', shirt: '#f28482', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Tosse “de cachorro” e barulho para respirar desde a madrugada.',
      priority: 'orange',
      vitals: { FC: '138 bpm', FR: '36 irpm', Tax: '37,9 °C', SpO2: '96%', Peso: '13 kg' },
      note: 'Chegou no colo da mãe.',
    },
    opening: '(mãe) Ele acordou com uma tosse esquisita, parece latido, e um barulho pra respirar. Fiquei apavorada.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou?', a: '(mãe) Estava resfriado fazia dois dias, com coriza e febre baixa. De madrugada acordou com essa tosse e o barulho.', key: true },
      { id: 'engasgo', cat: 'HDA', q: 'Ele engasgou com alguma coisa? Começou de repente, brincando?', a: '(mãe) Não, ele estava dormindo. Foi piorando aos pouquinhos depois do resfriado.', requires: 'inicio', key: true },
      { id: 'baba', cat: 'Sinais de alarme', q: 'Está babando, com dificuldade de engolir, ou quer ficar sentado inclinado pra frente?', a: '(mãe) Não. Tomou um pouco de leite agora há pouco e engoliu normal.', key: true },
      { id: 'voz', cat: 'HDA', q: 'A voz mudou?', a: '(mãe) Tá rouquinho.' },
      { id: 'episodios', cat: 'Antecedentes', q: 'Já teve isso antes?', a: '(mãe) Nunca, é a primeira vez.' },
      { id: 'exposicao', cat: 'Antecedentes', q: 'Comeu algo diferente, tomou remédio novo ou foi picado por inseto antes de começar?', a: '(mãe) Não, nada diferente.' },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinas em dia?', a: '(mãe) Em dia, tomou todas.' },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio?', a: '(mãe) Paracetamol pra febre ontem. E deixei ele no banheiro com o chuveiro quente, mas não adiantou.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Estridor inspiratório audível em repouso; tiragem supraesternal e subcostal visível em repouso. Murmúrio vesicular presente, sem sibilos.', key: true },
      { id: 'geral', label: 'Estado geral', finding: 'Alerta. Chora ao ser examinado e se acalma no colo da mãe. Corado, não toxemiado, sem cianose.', key: true },
      { id: 'pele', label: 'Pele', finding: 'Sem urticária ou angioedema.' },
      { id: 'nariz', label: 'Vias aéreas superiores', finding: 'Rinorreia hialina.' },
    ],
    exams: {
      chest_xray: { result: 'Sem alterações pulmonares.', relevance: 'unnecessary', note: 'Radiografia não é indicada de rotina no crupe.' },
      cbc: { result: 'Leucócitos 11.300/mm³, linfocitose.', relevance: 'unnecessary' },
      crp: { result: '9 mg/L.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'crupe', label: 'Laringotraqueobronquite viral (crupe) moderada', kind: 'correct' },
        { id: 'corpo_estranho', label: 'Aspiração de corpo estranho em via aérea', kind: 'plausible' },
        { id: 'epiglotite', label: 'Epiglotite bacteriana aguda', kind: 'plausible' },
        { id: 'asma', label: 'Crise aguda de asma', kind: 'clearly-wrong' },
        { id: 'coqueluche', label: 'Coqueluche (tosse em acessos)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'dexa_adre', label: 'Dexametasona oral 0,6 mg/kg em dose única e adrenalina nebulizada; observar por 2 a 4 h após a nebulização.', kind: 'correct' },
        { id: 'adre_so', label: 'Adrenalina nebulizada, sem corticoide, e alta assim que o estridor melhorar, com retorno se piorar.', kind: 'plausible' },
        { id: 'dexa_alta', label: 'Dexametasona oral 0,6 mg/kg em dose única e alta imediata, com orientações e retorno se piorar.', kind: 'plausible' },
        { id: 'rx_atb', label: 'Radiografia cervical e de tórax e amoxicilina com clavulanato por 7 dias, com alta após o resultado.', kind: 'clearly-wrong' },
        { id: 'vapor', label: 'Nebulização com soro e salbutamol a cada 20 min e vaporização em casa, sem corticoide.', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'O crupe é típico de 6 meses a 3 anos: sintomas de resfriado seguidos de tosse ladrante, rouquidão e estridor inspiratório, que costumam piorar à noite. Estridor e tiragem visíveis em repouso, sem agitação importante nem letargia, definem crupe moderado. A Sociedade Canadense de Pediatria recomenda corticoide em todo crupe, de leve a grave: dexametasona oral em dose única, sendo 0,6 mg/kg a dose mais usada (a revisão Cochrane de 2023 conclui que 0,15 mg/kg pode ser tão eficaz). No crupe moderado a grave soma-se adrenalina nebulizada (5 mL de L-adrenalina 1:1000, qualquer que seja a idade ou o peso), cujo efeito some em cerca de 2 h; a alta é segura se o estridor não voltar 2 a 4 h após a dose. Ar umidificado não tem benefício comprovado, antibiótico raramente é indicado e radiografia não é rotina. Ausência de tosse ladrante, febre alta súbita, salivação e posição de cheirar sugerem epiglotite.',
    references: [
      'Ortiz-Alvarez O; Canadian Paediatric Society, Acute Care Committee. Acute management of croup in the emergency department. Practice point, 2017, updated March 2026. cps.ca.',
      'Aregbesola A, Tam CM, Kothari A, Le ML, Ragheb M, Klassen TP. Glucocorticoids for croup in children. Cochrane Database Syst Rev. 2023;1(1):CD001955.',
      'Smith DK, McDermott AJ, Sullivan JF. Croup: diagnosis and management. Am Fam Physician. 2018;97(9):575–580.',
    ],
  },

  {
    id: 'peds-intussusception',
    specialty: 'pediatrics',
    type: 'new',
    settings: ['hospital'],
    difficulty: 2,
    patient: {
      name: 'Heitor Almeida', age: '10 meses', sex: 'M',
      look: { skin: '#8d5a3b', hair: '#1a100a', shirt: '#90be6d', figure: 'm', build: 'infant' },
      companion: { name: 'Camila (mãe)', look: { skin: '#8d5a3b', hair: '#1a100a', shirt: '#f9c74f', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Crises de choro forte e vômitos desde a madrugada; sangue nas fezes.',
      priority: 'orange',
      vitals: { FC: '152 bpm', FR: '34 irpm', Tax: '37,3 °C', SpO2: '98%', Peso: '9 kg' },
      note: 'Pálido e quieto na maca entre as crises.',
    },
    opening: '(mãe) Ele tem umas crises de choro, encolhe as perninhas, e depois fica molinho. Agora fez cocô com sangue.',
    questions: [
      { id: 'crises', cat: 'HDA', q: 'Como são essas crises?', a: '(mãe) Ele grita do nada, fica vermelho e encolhe as pernas na barriga. Passa uns minutos e volta, umas três vezes por hora.', key: true },
      { id: 'entre_crises', cat: 'HDA', q: 'E entre uma crise e outra, como ele fica?', a: '(mãe) Fica pálido, molinho, quase dormindo. Foi isso que me assustou.', requires: 'crises', key: true },
      { id: 'vomito', cat: 'HDA', q: 'Vomitou? Quantas vezes?', a: '(mãe) Três vezes, tudo o que mamou.', key: true },
      { id: 'fezes', cat: 'HDA', q: 'Como estão as fezes?', a: '(mãe) Ontem fez cocô normal. Hoje de manhã veio com sangue e uma meleca vermelho-escura.', key: true },
      { id: 'diarreia', cat: 'HDA', q: 'Teve diarreia nos últimos dias?', a: '(mãe) Não, nenhuma diarreia.', key: true },
      { id: 'doenca_recente', cat: 'Antecedentes', q: 'Esteve doente nos últimos dias?', a: '(mãe) Teve um resfriado semana passada, com um pouco de febre.' },
      { id: 'cirurgia', cat: 'Antecedentes', q: 'Já fez alguma cirurgia ou ficou internado?', a: '(mãe) Nunca.' },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinas em dia?', a: '(mãe) Tudo em dia.' },
    ],
    physical: [
      { id: 'abdome', label: 'Abdome', finding: 'Massa alongada palpável no quadrante superior direito. Flácido entre as crises, sem distensão, sem defesa e sem descompressão dolorosa.', key: true },
      { id: 'geral', label: 'Estado geral', finding: 'Pálido e hipoativo entre as crises de choro; responde ao estímulo.', key: true },
      { id: 'hidratacao', label: 'Hidratação', finding: 'Mucosas levemente secas, TEC 2 s.' },
      { id: 'toque', label: 'Toque retal', finding: 'Sangue com muco na luva.' },
    ],
    exams: {
      abdominal_us: { result: 'Imagem em alvo no corte transversal e em pseudorrim no longitudinal, no quadrante superior direito, compatível com invaginação ileocólica. Sem líquido livre significativo.', relevance: 'key' },
      abdominal_xray: { result: 'Pouco gás no quadrante inferior direito. Sem pneumoperitônio, sem sinais de obstrução de alto grau.', relevance: 'useful', note: 'Na suspeita de invaginação, a radiografia serve sobretudo para excluir pneumoperitônio.' },
      cbc: { result: 'Leucócitos 12.100/mm³, Hb 11,2 g/dL.', relevance: 'neutral' },
      crp: { result: '12 mg/L.', relevance: 'unnecessary' },
      urinalysis: { result: 'Sem alterações.', relevance: 'unnecessary' },
      head_ct: { result: 'Sem alterações.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'invaginacao', label: 'Invaginação intestinal ileocólica', kind: 'correct' },
        { id: 'disenteria', label: 'Disenteria bacteriana (shigelose)', kind: 'plausible' },
        { id: 'volvo', label: 'Volvo de intestino médio por má rotação', kind: 'plausible' },
        { id: 'colica', label: 'Cólica do lactente', kind: 'clearly-wrong' },
        { id: 'apendicite', label: 'Apendicite aguda', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'enema', label: 'Redução por enema guiado por imagem (ar ou soro), com cirurgião pediátrico disponível no hospital, sem antibiótico profilático.', kind: 'correct' },
        { id: 'laparotomia', label: 'Laparotomia de urgência para redução manual, com antibiótico profilático e jejum, sem tentar o enema antes.', kind: 'plausible' },
        { id: 'observar', label: 'Jejum, hidratação venosa e nova ultrassonografia em 6 h, aguardando redução espontânea, sem enema por enquanto.', kind: 'plausible' },
        { id: 'alta', label: 'Alta com soro de reidratação oral e antitérmico; retorno em 24 h se o sangue nas fezes continuar.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'A invaginação intestinal, ileocólica em mais de 80% dos casos e quase sempre idiopática, ocorre sobretudo entre 3 e 36 meses, e o atraso no diagnóstico pode levar a isquemia e infarto intestinal e até à morte. O quadro clássico (dor abdominal em crises, vômitos, fezes com sangue e massa abdominal) aparece completo em poucos casos, por isso a suspeita precisa ser alta; a letargia está entre os sinais ligados a maior risco de falha da redução. A ultrassonografia é o exame de escolha: imagem em alvo no corte transversal e pseudorrim no longitudinal; a radiografia serve sobretudo para excluir pneumoperitônio. Sem perfuração, peritonite ou choque, o tratamento de escolha é a redução por enema guiado por imagem. Antibiótico profilático antes do enema é desnecessário, e o hospital deve ter cirurgia pediátrica disponível e, no procedimento, alguém capaz de descomprimir um pneumoperitônio. Após a redução, a alta pode ser dada da emergência depois de cerca de 4 h de observação.',
    references: [
      'Kelley-Quon LI, Arthur LG, Williams RF, et al. Management of intussusception in children: a systematic review. J Pediatr Surg. 2021;56(3):587–596.',
      'Hwang J, Yoon HM, Kim PH, Jung AY, Lee JS, Cho YA. Current diagnosis and image-guided reduction for intussusception in children. Clin Exp Pediatr. 2023;66(1):12–21.',
    ],
  },
];
