// Internal medicine (adult) cases. Player-facing text is pt-BR by design.
// Schema documented in docs/MEDICAL-CONTENT.md. Every management decision must cite a reference.

export default [
  {
    id: 'im-dengue-warning-signs',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['upa', 'hospital', 'ubs'],
    difficulty: 2,
    patient: {
      name: 'Raimunda Ferreira', age: '34 anos', sex: 'F',
      look: { skin: '#a8714f', hair: '#1d1410', shirt: '#d9536f', figure: 'f', build: 'adult' },
    },
    triage: {
      complaint: 'Febre há 5 dias, “dor na barriga forte” e vômitos.',
      priority: 'orange',
      vitals: { PA: '110/70 mmHg', FC: '104 bpm', FR: '20 irpm', Tax: '37,4 °C', SpO2: '97%', Peso: '62 kg' },
      note: 'Refere que a febre “cedeu ontem”. Bairro com vários casos de dengue.',
    },
    opening: 'Doutor(a), eu achei que já tava ficando boa, a febre passou… mas hoje essa dor na barriga não deixa eu nem ficar em pé.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou?', a: 'Começou com febre alta, dor no corpo todo, atrás dos olhos… uns cinco dias. Ontem a febre sumiu.' },
      { id: 'dor', cat: 'HDA', q: 'Como é essa dor na barriga?', a: 'É uma dor que não para, tipo um aperto aqui em cima, do lado direito. Não melhora com nada.', key: true },
      { id: 'vomitos', cat: 'HDA', q: 'Quantas vezes vomitou?', a: 'Ah, perdi a conta… desde a madrugada. Tudo que eu bebo volta, até água.', key: true },
      { id: 'sangramento', cat: 'Sinais de alarme', q: 'Teve algum sangramento? Gengiva, nariz, urina?', a: 'Sangue não… ah, a gengiva sangrou um pouquinho escovando o dente hoje, mas achei que era a escova.', key: true },
      { id: 'tontura', cat: 'Sinais de alarme', q: 'Sente tontura ao levantar? Desmaiou?', a: 'Quando levanto fica tudo escuro um pouco. Desmaiar não.', key: true },
      { id: 'urina', cat: 'Sinais de alarme', q: 'Está urinando normalmente?', a: 'Pouquinho, doutor(a). Hoje acho que fui uma vez só, bem escura.' },
      { id: 'remedios', cat: 'Medicações', q: 'Tomou algum remédio?', a: 'Tomei um que a vizinha me deu pra febre e dor… um que começa com “dic”… diclo… alguma coisa. Não lembro direito.', key: true },
      { id: 'caixinha', cat: 'Medicações', q: 'Trouxe a caixa ou a cartela do remédio?', a: '(procura na bolsa) Tá aqui: “Diclofenaco sódico 50 mg”. Tomei uns três dias.', requires: 'remedios', key: true },
      { id: 'comorbidades', cat: 'Antecedentes', q: 'Tem alguma doença? Gestante?', a: 'Não tenho nada. Grávida não, menstruei faz duas semanas.' },
      { id: 'epidemio', cat: 'Epidemiologia', q: 'Alguém em casa ou na vizinhança com os mesmos sintomas?', a: 'Metade da rua teve dengue esse mês. Meu menino teve semana passada.' },
      { id: 'enchente', cat: 'Epidemiologia', q: 'Teve contato com enchente ou lama?', a: 'Não, aqui não alagou dessa vez.' },
    ],
    physical: [
      { id: 'geral', label: 'Estado geral e hidratação', finding: 'Regular estado geral, desidratada (+/4+), mucosas secas, perfusão periférica preservada (TEC 2 s).' },
      { id: 'abdome', label: 'Abdome', finding: 'Doloroso à palpação difusa, mais em hipocôndrio direito. Fígado palpável a 3 cm do rebordo costal direito, doloroso.', key: true },
      { id: 'pele', label: 'Pele', finding: 'Exantema maculopapular esparso em tronco. Sem petéquias espontâneas.' },
      { id: 'pa_postural', label: 'PA em pé (postural)', finding: 'Deitada 110/70 → em pé 96/64 mmHg, FC 118 bpm (hipotensão postural).', key: true },
      { id: 'pulmao', label: 'Aparelho respiratório', finding: 'Murmúrio vesicular reduzido em base direita.' },
    ],
    exams: {
      cbc: { result: 'Hematócrito 48% · Hemoglobina 16,0 g/dL · Leucócitos 2.900/mm³ · Plaquetas 62.000/mm³', relevance: 'key' },
      tourniquet_test: { result: 'Positiva (24 petéquias/2,5 cm²).', relevance: 'neutral' },
      rapid_dengue: { result: 'NS1 negativo · IgM reagente.', relevance: 'neutral' },
      liver_enzymes: { result: 'TGO 210 U/L · TGP 168 U/L', relevance: 'useful' },
      abdominal_us: { result: 'Hepatomegalia leve, espessamento da parede da vesícula biliar, pequena quantidade de líquido livre e derrame pleural à direita.', relevance: 'useful' },
      bun_creatinine: { result: 'Ureia 42 mg/dL · Creatinina 1,0 mg/dL', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'dengue_b', label: 'Dengue sem sinais de alarme (Grupo B)', kind: 'plausible' },
        { id: 'dengue_c', label: 'Dengue com sinais de alarme (Grupo C)', kind: 'correct' },
        { id: 'dengue_d', label: 'Dengue grave com choque (Grupo D)', kind: 'plausible' },
        // TODO(medical review): tagged clearly wrong because the case gives no flood or mud contact and dengue IgM is reactive; confirm.
        { id: 'lepto', label: 'Leptospirose', kind: 'clearly-wrong' },
        { id: 'gea', label: 'Gastroenterite aguda', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'obs_ev', label: 'Leito de observação/internação, hidratação venosa imediata (10 mL/kg de cristaloide na 1ª hora), reavaliação clínica e de hematócrito; suspender AINE.', kind: 'correct' },
        { id: 'alta_vo', label: 'Alta com hidratação oral de 60 mL/kg/dia, dipirona 1 g de 6/6 h se dor ou febre, hemograma de controle e retorno em 48 h ou antes se piorar.', kind: 'plausible', harmful: true },
        { id: 'aine', label: 'Alta com ibuprofeno 600 mg de 8/8 h para a dor abdominal e a mialgia, hidratação oral e retorno em 48 h com novo hemograma.', kind: 'clearly-wrong', harmful: true },
        { id: 'plaquetas', label: 'Internar e transfundir 1 unidade de plaquetas a cada 10 kg pela contagem de 62.000/mm³, com hidratação oral e nova contagem de plaquetas em 24 h.', kind: 'plausible', harmful: true },
        { id: 'uti_dva', label: 'Transferir para UTI e iniciar noradrenalina 0,1 mcg/kg/min de imediato, tratando o quadro como dengue grave com choque (Grupo D).', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'Dor abdominal intensa e contínua, vômitos persistentes, hepatomegalia > 2 cm, hipotensão postural, sangramento de mucosa e acúmulo de líquidos são sinais de alarme: classificam o caso como Grupo C, que exige hidratação venosa imediata em leito de observação/internação. A fase crítica costuma coincidir com a defervescência (3º–7º dia). AINEs e AAS são contraindicados na dengue. Transfusão de plaquetas não é indicada só pela contagem. NS1 perde sensibilidade após o 3º–5º dia e não muda a conduta: o diagnóstico é clínico-epidemiológico.',
    references: [
      'Brasil. Ministério da Saúde. Dengue: diagnóstico e manejo clínico — adulto e criança. 6. ed. Brasília, 2024.',
      'WHO. Dengue: guidelines for diagnosis, treatment, prevention and control. Geneva, 2009.',
    ],
    // Left waiting without IV fluids (P1-07): Group C progresses to compensated shock (Group D). Shock signs, the
    // Group D expansion, albumin and platelet rules follow the Ministry of Health manual (6. ed., 2024, items 2.2,
    // 6.4 and table 1: compensated shock keeps the systolic pressure, with a rising diastolic and convergent pressure).
    deterioration: {
      priority: 'red',
      vitals: { PA: '108/92 mmHg', FC: '132 bpm', FR: '28 irpm', Tax: '36,6 °C', SpO2: '96%', Peso: '62 kg' },
      note: 'Na sala de espera, vomitou mais duas vezes e não urinou desde a chegada. Está com mãos e pés frios e pulso fraco.',
      opening: '(deitada na maca, com a voz fraca) Doutor(a)… tô muito fraca, sentindo frio… essa dor na barriga não passa e vomitei de novo lá fora.',
      questions: {
        vomitos: 'Vomitei mais duas vezes lá fora, na sala de espera. Nem a água para.',
        tontura: 'Agora até sentada fica tudo escuro e o coração dispara. Não consigo ficar em pé.',
        urina: 'Desde que cheguei não fiz xixi nenhum. Hoje foi só aquela vez de manhã, bem escura.',
      },
      physical: {
        geral: 'Mau estado geral, lúcida e orientada. Mucosas secas. Extremidades frias, pulsos periféricos finos, tempo de enchimento capilar 4 s.',
        pa_postural: 'Não tolera sentar: refere escurecimento visual. Deitada 108/92 mmHg (pressão convergente), FC 132 bpm.',
      },
      exams: {
        cbc: { result: 'Hematócrito 53% · Hemoglobina 17,7 g/dL · Leucócitos 3.100/mm³ · Plaquetas 41.000/mm³' },
      },
      reassess: 'geral',
      diagnosis: {
        options: [
          { id: 'dengue_d', label: 'Dengue grave com choque (Grupo D)', kind: 'correct' },
          { id: 'dengue_c', label: 'Dengue com sinais de alarme (Grupo C)', kind: 'plausible' },
          { id: 'hemorragico', label: 'Choque hemorrágico por sangramento digestivo', kind: 'plausible' },
          // TODO(medical review): tagged clearly wrong, as in the case's own list: no flood or mud contact and dengue IgM is reactive; confirm.
          { id: 'lepto', label: 'Leptospirose', kind: 'clearly-wrong' },
          { id: 'gea', label: 'Gastroenterite aguda com desidratação', kind: 'clearly-wrong' },
        ],
      },
      conduct: {
        options: [
          { id: 'expansao', label: 'Soro fisiológico 0,9% 20 mL/kg em até 20 min, de imediato, inclusive durante a transferência, repetindo até 3 vezes; reavaliar a cada 15–30 min, hematócrito em 2 h e leito de UTI.', kind: 'correct' },
          // TODO(medical review): flagged harmful because Group C rates under-treat shock and delay the Group D expansion; confirm.
          { id: 'grupo_c', label: 'Soro fisiológico 0,9% 10 mL/kg na 1ª hora em leito de observação, reavaliação clínica após 1 h e hematócrito em 2 h; suspender o AINE e manter dipirona se dor.', kind: 'plausible', harmful: true },
          { id: 'albumina', label: 'Albumina 1 g/kg IV na primeira hora pelo hematócrito de 53%, antes de qualquer cristaloide, com reavaliação clínica a cada 30 min e vaga em leito de UTI.', kind: 'plausible' },
          { id: 'dva', label: 'Noradrenalina 0,1 mcg/kg/min em veia periférica de imediato, sem expansão volêmica, para corrigir a pressão convergente, e transferir para a UTI.', kind: 'clearly-wrong', harmful: true },
          { id: 'plaquetas', label: 'Transfundir 1 unidade de plaquetas a cada 10 kg pela contagem de 41.000/mm³ e manter a hidratação oral até liberar a vaga de UTI.', kind: 'clearly-wrong', harmful: true },
        ],
      },
      teaching: 'Sem hidratação venosa, a dengue com sinais de alarme pode evoluir para choque por extravasamento plasmático, em geral entre o 4º e o 5º dia (do 3º ao 7º), logo após a queda da febre. No choque compensado a paciente segue lúcida e a sistólica se mantém, mas a diastólica sobe e a pressão fica convergente (diferença menor que 20 mmHg), com taquicardia, extremidades frias, pulso fino e enchimento capilar lento; a hipotensão é tardia. O hematócrito em ascensão mostra a hemoconcentração. No Grupo D, a expansão com soro fisiológico 20 mL/kg em até 20 minutos começa de imediato, em qualquer nível de atenção e mesmo durante a transferência, e pode ser repetida até 3 vezes, com reavaliação a cada 15–30 minutos, hematócrito a cada 2 horas e leito de UTI. Albumina só entra se o choque persistir com hematócrito em ascensão após reposição adequada, e plaquetas não se transfundem pela contagem.',
      references: [
        'Brasil. Ministério da Saúde. Dengue: diagnóstico e manejo clínico — adulto e criança. 6. ed. Brasília, 2024.',
      ],
    },
  },

  {
    id: 'im-stemi',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['upa', 'hospital', 'ubs'],
    difficulty: 2,
    timeCritical: { minutes: 20, reason: 'No IAM com supra, ECG em até 10 min e decisão de reperfusão rápida: “tempo é músculo”.' },
    patient: {
      name: 'José Carlos Batista', age: '58 anos', sex: 'M',
      look: { skin: '#c98e66', hair: '#8f8f8f', shirt: '#4d6fa3', figure: 'm', build: 'adult' },
    },
    triage: {
      complaint: '“Queimação no estômago” há 1 hora, suando frio.',
      priority: 'orange',
      vitals: { PA: '150/92 mmHg', FC: '96 bpm', FR: '20 irpm', Tax: '36,3 °C', SpO2: '96%', HGT: '186 mg/dL' },
      note: 'Paciente diz que “deve ser gastrite”. Sudoreico.',
    },
    opening: 'Deve ser a feijoada de ontem, doutor(a). Só queria um remédio pro estômago que eu tenho que voltar pro serviço.',
    questions: [
      { id: 'dor', cat: 'HDA', q: 'Como é a dor? Aperto, queimação, pontada?', a: 'É tipo… um peso. Um aperto aqui no meio (mostra o centro do peito com a mão fechada). Começou queimando o estômago.', key: true },
      { id: 'irradia', cat: 'HDA', q: 'A dor vai para algum lugar?', a: 'Agora que você falou… dói o braço esquerdo e o queixo. Achei que era de dormir de mau jeito.', key: true },
      { id: 'tempo', cat: 'HDA', q: 'Há quanto tempo começou? Foi em repouso?', a: 'Faz uma hora, mais ou menos. Tava sentado no caminhão, parado no trânsito.', key: true },
      { id: 'sintomas', cat: 'HDA', q: 'Sentiu falta de ar, enjoo, suor?', a: 'Suei muito, deu um enjoo. Falta de ar um pouco.' },
      { id: 'antes', cat: 'HDA', q: 'Já teve essa dor antes?', a: 'Umas vezes subindo ladeira dava um cansaço no peito, mas passava parando.' },
      { id: 'comorb', cat: 'Antecedentes', q: 'Tem pressão alta, diabetes, colesterol?', a: 'Pressão e diabetes. Colesterol o médico falou que tava alto, mas não comecei o remédio.' },
      { id: 'meds', cat: 'Medicações', q: 'Quais remédios usa?', a: 'Tomo o da pressão e o do açúcar. Um branquinho redondo e um comprido… o nome eu não sei, minha mulher que sabe.' },
      { id: 'receita', cat: 'Medicações', q: 'Tem receita ou foto das caixas no celular?', a: '(mostra foto no celular) Losartana 50 mg e metformina 850 mg.', requires: 'meds' },
      { id: 'tabaco', cat: 'Hábitos', q: 'Fuma?', a: 'Um maço por dia desde os 18. Tô tentando parar.' },
      { id: 'familia', cat: 'Antecedentes', q: 'Alguém na família teve infarto?', a: 'Meu pai morreu do coração com 60.' },
      { id: 'dissec', cat: 'Sinais de alarme', q: 'A dor é rasgando, vai para as costas?', a: 'Não, nas costas não. É mais aperto mesmo.' },
    ],
    physical: [
      { id: 'geral', label: 'Estado geral', finding: 'Ansioso, sudoreico, pálido.' },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Ritmo regular, 2 tempos, sem sopros. Pulsos simétricos nos 4 membros.' },
      { id: 'pulmao', label: 'Aparelho respiratório', finding: 'Murmúrio vesicular presente, sem crepitações.' },
      { id: 'pa_bilat', label: 'PA nos dois braços', finding: 'MSD 150/92 · MSE 148/90 mmHg (sem diferença significativa).' },
      { id: 'abdome', label: 'Abdome', finding: 'Flácido, indolor, sem sinais de irritação peritoneal.' },
    ],
    exams: {
      ecg: { result: 'Ritmo sinusal, FC 94 bpm. Supradesnivelamento do segmento ST de 3 mm em V1–V4, com infradesnivelamento recíproco em DII, DIII e aVF.', relevance: 'key' },
      troponin: { result: 'Troponina I ultrassensível: 1.240 ng/L (elevada).', relevance: 'neutral', note: 'No IAM com supra, não se aguarda troponina para indicar reperfusão.' },
      chest_xray: { result: 'Área cardíaca normal, sem congestão, mediastino não alargado.', relevance: 'neutral' },
      capillary_glucose: { result: '186 mg/dL', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'iamcsst', label: 'IAM com supradesnivelamento de ST (parede anterior)', kind: 'correct' },
        { id: 'iamssst', label: 'IAM sem supradesnivelamento de ST (infradesnível de ST no ECG)', kind: 'plausible' },
        { id: 'angina', label: 'Angina estável (dor aos esforços, alivia com repouso)', kind: 'clearly-wrong' },
        { id: 'drge', label: 'Doença do refluxo gastroesofágico (esofagite péptica)', kind: 'clearly-wrong' },
        { id: 'dissecao', label: 'Dissecção aguda de aorta (dor dilacerante irradiada para o dorso)', kind: 'plausible' },
      ],
    },
    conduct: {
      options: [
        { id: 'reperfusao', label: 'AAS 300 mg mastigado, monitorização, acionar regulação/SAMU para reperfusão (angioplastia primária; fibrinólise se angioplastia não disponível em tempo hábil).', kind: 'correct' },
        { id: 'aguarda_trop', label: 'AAS 300 mg e monitorização na sala de emergência, sem acionar a regulação; colher troponina, repetir em 3 h e só então decidir sobre reperfusão e transferência.', kind: 'plausible', harmful: true },
        { id: 'ibp_alta', label: 'Tratar como gastrite: omeprazol 40 mg EV, antiácido e sintomáticos na unidade; alta com omeprazol oral e consulta na UBS em 7 dias.', kind: 'clearly-wrong', harmful: true },
        { id: 'eda', label: 'Omeprazol oral, orientação dietética e encaminhamento para endoscopia digestiva alta ambulatorial, com retorno após o exame.', kind: 'clearly-wrong', harmful: true },
        // TODO(medical review): rewritten from a discharge-with-stress-test option (P1-10) so the list has a second plausible
        // management; treating STEMI as NSTE-ACS delays reperfusion, hence harmful. Confirm the wording and the flag.
        { id: 'estratificar_sca', label: 'AAS 300 mg, clopidogrel 300 mg e enoxaparina 1 mg/kg SC; internar em leito monitorizado como SCA sem supra de ST e programar cateterismo nas próximas 24–72 h.', kind: 'plausible', harmful: true },
      ],
    },
    teaching: 'Dor torácica em aperto com irradiação para braço esquerdo e mandíbula, sudorese e fatores de risco (HAS, DM, tabagismo, história familiar) exigem ECG em até 10 minutos da chegada. Supra de ST em ≥ 2 derivações contíguas define IAMCSST: a conduta é antiagregação e reperfusão imediata — não se espera troponina. Pacientes diabéticos e idosos frequentemente descrevem a dor como “queimação” ou “gastrite”.',
    references: [
      'Sociedade Brasileira de Cardiologia. V Diretriz da SBC sobre Tratamento do IAM com Supradesnível do Segmento ST. Arq Bras Cardiol. 2015;105(2 Supl 1).',
      'Byrne RA, et al. 2023 ESC Guidelines for the management of acute coronary syndromes. Eur Heart J. 2023;44:3720–3826.',
    ],
  },

  {
    id: 'im-cap',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['upa', 'hospital'],
    difficulty: 1,
    patient: {
      name: 'Maria das Graças Souza', age: '52 anos', sex: 'F',
      look: { skin: '#e0b48f', hair: '#5a3a22', shirt: '#7bb661', figure: 'f', build: 'adult' },
    },
    triage: {
      complaint: 'Tosse com catarro e febre há 4 dias.',
      priority: 'yellow',
      vitals: { PA: '128/78 mmHg', FC: '98 bpm', FR: '22 irpm', Tax: '38,6 °C', SpO2: '94%' },
      note: 'Lúcida e orientada.',
    },
    opening: 'Começou com um resfriadinho, sabe? Aí travou o peito e agora dói aqui do lado quando eu respiro fundo.',
    questions: [
      { id: 'tosse', cat: 'HDA', q: 'Como é a tosse? Tem catarro?', a: 'Tem, amarelo… às vezes meio esverdeado. Sangue não.' },
      { id: 'tempo', cat: 'HDA', q: 'Há quanto tempo está com tosse?', a: 'Uns quatro dias. Antes disso tava boa.', key: true },
      { id: 'dor', cat: 'HDA', q: 'Onde é a dor ao respirar?', a: 'Aqui embaixo, do lado direito. Pontada quando puxo o ar.' },
      { id: 'confusao', cat: 'Sinais de alarme', q: 'Alguém notou a senhora confusa ou sonolenta?', a: 'Não, minha filha disse que eu tô até falando demais.', key: true },
      { id: 'comorb', cat: 'Antecedentes', q: 'Tem alguma doença? Pressão, diabetes, coração, rim?', a: 'Não tenho nada não. Só uma tireoide que o médico olhou uma vez, mas não tomo remédio.', key: true },
      { id: 'meds', cat: 'Medicações', q: 'Usa algum remédio? Tomou antibiótico nos últimos 3 meses?', a: 'Remédio não. Antibiótico… acho que não. Só tomei chá de alho com mel.', key: true },
      { id: 'tabaco', cat: 'Hábitos', q: 'Fuma ou já fumou?', a: 'Parei faz anos. Bom… de vez em quando um cigarrinho numa festa.' },
      { id: 'tb', cat: 'Epidemiologia', q: 'Perdeu peso, suor noturno, contato com tuberculose?', a: 'Não perdi peso não, até engordei. Ninguém com tuberculose que eu saiba.' },
      { id: 'perna', cat: 'Sinais de alarme', q: 'Teve inchaço ou dor na panturrilha? Viagem longa ou cirurgia recente?', a: 'Não, nada disso.' },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a algum medicamento?', a: 'Não que eu saiba.' },
    ],
    physical: [
      { id: 'pulmao', label: 'Aparelho respiratório', finding: 'Expansibilidade reduzida à direita, macicez e estertores crepitantes em base direita, broncofonia aumentada.', key: true },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Ritmo regular, sem sopros, sem turgência jugular.' },
      { id: 'mmii', label: 'Membros inferiores', finding: 'Sem edema, panturrilhas livres.' },
      { id: 'neuro', label: 'Estado mental', finding: 'Lúcida, orientada em tempo e espaço.' },
    ],
    exams: {
      chest_xray: { result: 'Consolidação com broncograma aéreo em lobo inferior direito. Sem derrame pleural significativo.', relevance: 'key' },
      cbc: { result: 'Leucócitos 14.800/mm³ (85% neutrófilos), Hb 13,1 g/dL, plaquetas 280.000/mm³.', relevance: 'neutral' },
      crp: { result: 'PCR 96 mg/L.', relevance: 'neutral' },
      bun_creatinine: { result: 'Ureia 30 mg/dL · Creatinina 0,8 mg/dL', relevance: 'useful', note: 'Ureia normal mantém CURB-65 = 0.' },
      rapid_covid: { result: 'Não reagente.', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'pac', label: 'Pneumonia adquirida na comunidade (baixo risco, CURB-65 = 0)', kind: 'correct' },
        { id: 'bronquite', label: 'Bronquite aguda (viral, sem consolidação pulmonar)', kind: 'plausible' },
        { id: 'tb', label: 'Tuberculose pulmonar ativa (forma pós-primária)', kind: 'clearly-wrong' },
        { id: 'tep', label: 'Tromboembolismo pulmonar agudo (com infarto pulmonar)', kind: 'plausible' },
        { id: 'ic', label: 'Insuficiência cardíaca descompensada (congestão pulmonar)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'ambulatorial', label: 'Tratamento ambulatorial com amoxicilina (ou macrolídeo), sintomáticos, orientação de sinais de alarme e reavaliação em 48–72 h.', kind: 'correct' },
        { id: 'internacao_ev', label: 'Internação em enfermaria com ceftriaxona 1 g EV de 12/12 h associada a macrolídeo, hemoculturas e reavaliação diária até a troca para via oral.', kind: 'plausible' },
        { id: 'uti', label: 'Internação em UTI com ceftriaxona e azitromicina EV, gasometria arterial, hemoculturas e monitorização contínua.', kind: 'clearly-wrong' },
        { id: 'sintomaticos', label: 'Apenas sintomáticos (dipirona, hidratação e lavagem nasal), sem antibiótico, tratando como virose; retorno se piorar.', kind: 'plausible' },
        { id: 'tb_trat', label: 'Iniciar esquema básico para tuberculose (RHZE por 2 meses e RH por 4 meses) sem baciloscopia, com notificação e busca de contatos.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'Quadro agudo com febre, tosse produtiva, dor pleurítica e consolidação localizada à radiografia confirma PAC. CURB-65 (Confusão, Ureia > 50 mg/dL, FR ≥ 30, PAS < 90 ou PAD ≤ 60, idade ≥ 65) = 0: tratamento ambulatorial. Sem comorbidades e sem antibiótico recente, amoxicilina ou macrolídeo são primeira linha. Hemograma e PCR não mudam a decisão de local de tratamento.',
    references: [
      'Corrêa RA, et al. Recomendações para o manejo da pneumonia adquirida na comunidade 2018. J Bras Pneumol. 2018;44(5):405–423.',
      'Lim WS, et al. Defining community acquired pneumonia severity on presentation to hospital (CURB-65). Thorax. 2003;58:377–382.',
    ],
  },

  {
    id: 'im-cystitis',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['ubs', 'upa'],
    difficulty: 1,
    patient: {
      name: 'Thaís Moreira', age: '27 anos', sex: 'F',
      look: { skin: '#8d5a3b', hair: '#2a1a12', shirt: '#f0a43a', figure: 'f', build: 'adult' },
    },
    triage: {
      complaint: 'Ardência ao urinar há 2 dias.',
      priority: 'green',
      vitals: { PA: '116/72 mmHg', FC: '78 bpm', FR: '16 irpm', Tax: '36,6 °C', SpO2: '99%' },
      note: '',
    },
    opening: 'Tá ardendo muito pra fazer xixi, e eu fico indo toda hora no banheiro, mas sai só um pouquinho.',
    questions: [
      { id: 'urgencia', cat: 'HDA', q: 'Sente urgência para urinar? Sangue na urina?', a: 'Urgência sim, parece que vai escapar. Ontem saiu um xixi meio rosado.' },
      { id: 'febre', cat: 'Sinais de alarme', q: 'Teve febre, calafrio ou dor nas costas?', a: 'Febre não. Dor nas costas não… só um incômodo embaixo da barriga.', key: true },
      { id: 'gestacao', cat: 'Sinais de alarme', q: 'Pode estar grávida? Quando foi a última menstruação?', a: 'Não, uso anticoncepcional direitinho. Menstruei faz 10 dias.', key: true },
      { id: 'corrimento', cat: 'HDA', q: 'Tem corrimento, coceira ou dor na relação?', a: '(fica sem graça) Não… nada diferente lá. Corrimento não.', key: true },
      { id: 'sexual', cat: 'Antecedentes', q: 'Tem parceria sexual? Usa preservativo?', a: 'Tenho namorado, sim. Camisinha às vezes… mais no começo.' },
      { id: 'previas', cat: 'Antecedentes', q: 'Já teve isso antes?', a: 'Uma vez, ano passado. Tomei um remédio de dose única e passou.' },
      { id: 'meds', cat: 'Medicações', q: 'Usa algum remédio?', a: 'Só o anticoncepcional. Ah, e tomei um comprimido que deixa o xixi laranja, que a moça da farmácia indicou.', key: false },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a medicamento?', a: 'Não.' },
      { id: 'comorb', cat: 'Antecedentes', q: 'Tem diabetes ou alguma doença nos rins?', a: 'Não, sou saudável.' },
    ],
    physical: [
      { id: 'abdome', label: 'Abdome', finding: 'Leve dor à palpação suprapúbica, sem massas.' },
      { id: 'giordano', label: 'Punho-percussão lombar (Giordano)', finding: 'Negativa bilateralmente.', key: true },
      { id: 'geral', label: 'Estado geral', finding: 'Bom estado geral, hidratada, afebril.' },
    ],
    exams: {
      urine_dipstick: { result: 'Leucócito-esterase +++ · Nitrito positivo · Sangue ++.', relevance: 'useful' },
      urinalysis: { result: 'Leucocitúria (> 50/campo), hematúria, bacteriúria intensa.', relevance: 'neutral' },
      urine_culture: { result: 'Coletada. Resultado em 48–72 h.', relevance: 'unnecessary', note: 'Na cistite não complicada da mulher não gestante, urocultura não é rotina.' },
      cbc: { result: 'Sem alterações.', relevance: 'unnecessary' },
      abdominal_us: { result: 'Rins e vias urinárias sem alterações.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'cistite', label: 'Cistite aguda não complicada', kind: 'correct' },
        { id: 'pielo', label: 'Pielonefrite aguda', kind: 'plausible' },
        { id: 'vaginite', label: 'Vulvovaginite (candidíase)', kind: 'clearly-wrong' },
        { id: 'uretrite', label: 'Uretrite por IST (clamídia/gonococo)', kind: 'plausible' },
        { id: 'litiase', label: 'Litíase urinária', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'curto', label: 'Fosfomicina 3 g dose única ou nitrofurantoína por 5 dias; orientar retorno se febre ou dor lombar.', kind: 'correct' },
        { id: 'cipro14', label: 'Ciprofloxacino 500 mg de 12/12 h por 14 dias, com urocultura de controle ao fim do tratamento e retorno se surgir febre.', kind: 'plausible' },
        { id: 'ceftri', label: 'Internação com ceftriaxona 1 g EV ao dia, urocultura e hemoculturas, até 48 h sem febre e troca para via oral.', kind: 'clearly-wrong' },
        { id: 'esperar_uro', label: 'Colher urocultura com antibiograma e só iniciar antibiótico com o resultado, mesmo com disúria e polaciúria.', kind: 'plausible' },
        { id: 'antifungico', label: 'Fluconazol 150 mg VO em dose única por suspeita de candidíase vaginal; retorno se a ardência persistir.', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'Disúria, polaciúria e urgência em mulher jovem não gestante, sem febre, dor lombar ou corrimento, têm alta probabilidade de cistite: o diagnóstico é clínico. Primeira linha: fosfomicina dose única ou nitrofurantoína 5 dias. Fluoroquinolonas devem ser poupadas (efeitos adversos e resistência). Urocultura é indicada em gestantes, homens, falha terapêutica, recorrência ou suspeita de pielonefrite.',
    references: [
      'Gupta K, et al. International clinical practice guidelines for the treatment of acute uncomplicated cystitis and pyelonephritis in women. Clin Infect Dis. 2011;52(5):e103–e120.',
      'EAU Guidelines on Urological Infections. European Association of Urology, 2024.',
    ],
  },

  {
    id: 'im-t2dm-follow-up',
    specialty: 'internal-medicine',
    type: 'follow_up',
    settings: ['ubs'],
    difficulty: 2,
    patient: {
      name: 'Antônio Pereira', age: '61 anos', sex: 'M',
      look: { skin: '#b07a55', hair: '#d7d7d7', shirt: '#9b6b43', figure: 'm', build: 'elder' },
    },
    triage: {
      complaint: 'Retorno com exames.',
      priority: 'blue',
      vitals: { PA: '134/84 mmHg', FC: '76 bpm', Peso: '88 kg', IMC: '31,2 kg/m²', HGT: '212 mg/dL' },
      note: 'Trouxe exames e um papel do oftalmologista.',
    },
    previousNote: {
      title: 'Registro da consulta anterior (há 3 meses) — Dra. Patrícia, MFC',
      text: 'DM2 diagnosticado há 3 meses (glicemia de jejum 168 e 174 mg/dL). Iniciada metformina 850 mg 2x/dia. Orientada dieta e atividade física. Solicitados HbA1c, perfil lipídico, creatinina, EAS. Encaminhado ao oftalmologista para fundoscopia. Retorno com exames.',
    },
    counterReference: {
      title: 'Contrarreferência — Oftalmologia (Policlínica)',
      text: 'Fundoscopia: retinopatia diabética não proliferativa leve em ambos os olhos. Sem edema macular. Controle glicêmico e pressórico. Retorno anual.',
    },
    opening: 'Trouxe os papéis aqui, doutor(a). O do olho também. Mas vou ser sincero… aquele remédio eu parei.',
    questions: [
      { id: 'parou', cat: 'Medicações', q: 'Por que parou o remédio?', a: 'Me soltou o intestino. Tive que sair correndo do ônibus duas vezes, aí parei. Tomava em jejum, antes do café.', key: true },
      { id: 'como_tomava', cat: 'Medicações', q: 'Como o senhor tomava? Com as refeições?', a: 'Tomava os dois de manhã cedo, de estômago vazio, que achei que fazia efeito mais rápido.', requires: 'parou', key: true },
      { id: 'outros_meds', cat: 'Medicações', q: 'Toma algum outro remédio?', a: 'Um pra próstata que o urologista passou… não lembro o nome. E às vezes uma dipirona.' },
      { id: 'catabolismo', cat: 'Sinais de alarme', q: 'Perdeu peso sem querer? Muita sede, muito xixi?', a: 'Não, o peso até subiu um pouquinho. Sede normal.', key: true },
      { id: 'hipo', cat: 'Sinais de alarme', q: 'Teve tremedeira, suor frio, mal-estar de açúcar baixo?', a: 'Não.' },
      { id: 'dieta', cat: 'Hábitos', q: 'Como está a alimentação e atividade física?', a: 'Diminuí o refrigerante… mas o pão com manteiga de manhã não tem jeito. Caminhar, só até o ponto.' },
      { id: 'pes', cat: 'Sinais de alarme', q: 'Sente formigamento ou feridas nos pés?', a: 'Formiga um pouquinho à noite, mas é pouco.' },
      { id: 'tabaco', cat: 'Hábitos', q: 'Fuma ou bebe?', a: 'Fumar não. Uma cervejinha no domingo.' },
    ],
    physical: [
      { id: 'pes', label: 'Exame dos pés (monofilamento, pulsos)', finding: 'Pele íntegra, sem úlceras. Sensibilidade ao monofilamento preservada. Pulsos pediosos presentes.', key: true },
      { id: 'pa', label: 'Pressão arterial (2ª medida)', finding: '132/82 mmHg.' },
      { id: 'cintura', label: 'Circunferência abdominal', finding: '108 cm.' },
    ],
    exams: {
      hba1c: { result: 'HbA1c 9,4% (trazido pelo paciente).', brought: true, relevance: 'key' },
      bun_creatinine: { result: 'Creatinina 1,0 mg/dL · TFGe 82 mL/min/1,73 m² (trazido).', brought: true, relevance: 'useful' },
      lipid_panel: { result: 'LDL 148 mg/dL · HDL 38 mg/dL · TG 210 mg/dL (trazido).', brought: true, relevance: 'useful' },
      urinalysis: { result: 'Glicosúria ++, sem proteinúria (trazido).', brought: true, relevance: 'neutral' },
      capillary_glucose: { result: '212 mg/dL', relevance: 'neutral' },
    },
    diagnosis: {
      options: [
        { id: 'dm2_adesao', label: 'DM2 com controle inadequado por baixa adesão (intolerância gastrointestinal à metformina)', kind: 'correct' },
        { id: 'dm2_controlado', label: 'DM2 controlado (diarreia sem relação com a medicação e metas glicêmicas atingidas)', kind: 'clearly-wrong' },
        { id: 'lada', label: 'Diabetes autoimune latente do adulto (LADA), com perda progressiva da função da célula beta', kind: 'clearly-wrong' },
        { id: 'drc', label: 'Doença renal do diabetes, com metformina contraindicada pela queda da filtração glomerular', kind: 'plausible' },
        { id: 'falha_metf', label: 'Falência primária à metformina (sem resposta glicêmica apesar da tomada regular)', kind: 'plausible' },
      ],
    },
    conduct: {
      options: [
        { id: 'retitular', label: 'Reintroduzir metformina com as refeições, em dose baixa e titulação lenta (ou formulação XR); associar 2º antidiabético; iniciar estatina; reforçar MEV e retorno em 3 meses.', kind: 'correct' },
        { id: 'insulina', label: 'Suspender a metformina e os demais orais e iniciar insulina basal-bolus (NPH e regular, 0,5 UI/kg/dia), com glicemias capilares antes das refeições e retorno em 1 mês.', kind: 'plausible' },
        // TODO(medical review): tagged clearly wrong because HbA1c 9,4% rules out diet alone at once; confirm it is not plausible.
        { id: 'so_dieta', label: 'Suspender a metformina pela diarreia e manter apenas dieta e atividade física, com nova HbA1c em 3 meses antes de decidir a medicação.', kind: 'clearly-wrong' },
        { id: 'encaminha', label: 'Encaminhar ao endocrinologista para ajuste do tratamento e encerrar o acompanhamento na UBS; manter a prescrição de metformina até a consulta.', kind: 'clearly-wrong' },
        { id: 'sulfo_max', label: 'Trocar a metformina por glibenclamida isolada em dose máxima (20 mg/dia), tomada antes do café da manhã, e retorno em 3 meses com nova HbA1c.', kind: 'plausible' },
      ],
    },
    teaching: 'Diarreia é o efeito adverso mais comum da metformina e cai muito com tomada junto às refeições, titulação lenta e formulação de liberação prolongada. HbA1c 9,4% sem sinais de catabolismo: terapia combinada oral é adequada; insulina é reservada a sintomas catabólicos ou HbA1c muito elevada. DM2 com 40–75 anos tem indicação de estatina. O cuidado continuado é da Atenção Primária, com apoio dos especialistas.',
    references: [
      'Sociedade Brasileira de Diabetes. Diretriz da SBD — Tratamento farmacológico da hiperglicemia no DM2. 2024.',
      'American Diabetes Association. Standards of Care in Diabetes—2025. Diabetes Care. 2025;48(Suppl 1).',
      'Brasil. Ministério da Saúde. Protocolo Clínico e Diretrizes Terapêuticas do Diabete Melito Tipo 2. 2024.',
    ],
  },

  {
    id: 'im-hypertensive-pseudocrisis',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['upa', 'ubs', 'hospital'],
    difficulty: 2,
    patient: {
      name: 'Maria do Socorro Lima', age: '58 anos', sex: 'F',
      look: { skin: '#b9825c', hair: '#5a5a5a', shirt: '#7a9e4f', figure: 'f', build: 'adult' },
    },
    triage: {
      complaint: 'Dor de cabeça e “pressão nas alturas”.',
      priority: 'yellow',
      vitals: { PA: '196/112 mmHg', FC: '88 bpm', FR: '16 irpm', Tax: '36,4 °C', SpO2: '98%' },
      note: 'Hipertensa. Mediu a pressão na farmácia e mandaram vir “correndo”. Chorosa.',
    },
    opening: 'Doutor(a), minha pressão tá 19 por 11! A moça da farmácia disse que eu ia ter um derrame. Não vai botar aquele comprimidinho embaixo da língua, não?',
    questions: [
      { id: 'cefaleia', cat: 'HDA', q: 'Como é essa dor de cabeça? Quando começou?', a: 'Começou ontem de noite, depois de uma briga feia com meu filho. Aperta a cabeça toda, parece uma faixa, e pega a nuca. Já tive igual outras vezes.', key: true },
      { id: 'peito', cat: 'Sinais de alarme', q: 'Sente dor no peito, falta de ar ou dor nas costas?', a: 'Não, nada disso. Só a cabeça e esse nervoso.', key: true },
      { id: 'neuro', cat: 'Sinais de alarme', q: 'Teve fraqueza em algum lado do corpo, fala enrolada, visão embaçada ou confusão?', a: 'Não. Tô enxergando bem, falando normal. Só chorei muito.', key: true },
      { id: 'pior_dor', cat: 'Sinais de alarme', q: 'Foi a pior dor de cabeça da sua vida? Começou de repente? Vomitou?', a: 'Não, foi aumentando devagar. Vomitar não vomitei.' },
      { id: 'remedios', cat: 'Medicações', q: 'Quais remédios a senhora usa para a pressão?', a: 'Tomo o da pressão, um branquinho, de manhã e de noite. E um outro que faz urinar.', key: true },
      { id: 'adesao', cat: 'Medicações', q: 'Está tomando todos os dias? Faltou algum?', a: '(sem graça) O branquinho, a losartana, acabou no posto faz uns dez dias. Disseram pra voltar semana que vem e eu fui deixando… O de urinar eu tomo quando lembro.', requires: 'remedios', key: true },
      { id: 'outros', cat: 'Medicações', q: 'Tomou algum outro remédio por conta própria esses dias?', a: 'Só um chá de camomila. Remédio pra dor não tomei, fiquei com medo de subir mais a pressão.' },
      { id: 'antecedentes', cat: 'Antecedentes', q: 'Tem diabetes, problema no coração ou nos rins? Já teve derrame ou infarto?', a: 'Só a pressão, faz uns dez anos. Derrame e infarto nunca tive, graças a Deus.' },
      { id: 'habitual', cat: 'Antecedentes', q: 'Quanto costuma dar a sua pressão em casa ou no posto?', a: 'Quando eu tomo o remédio direitinho fica 14 por 9. Sem ele vai lá pra cima.' },
      { id: 'habitos', cat: 'Hábitos', q: 'Como está o sal, o café, o sono?', a: 'Dormir eu não dormi nada essa noite. Sal eu maneiro… mais ou menos.' },
    ],
    physical: [
      { id: 'pa_repetida', label: 'PA repetida após repouso em ambiente calmo', finding: 'Após 30 min sentada em sala silenciosa: 176/102 mmHg no braço direito e 174/100 mmHg no esquerdo (três medidas, estáveis).', key: true },
      { id: 'neuro', label: 'Neurológico', finding: 'Alerta, orientada, fala fluente. Força e sensibilidade simétricas, sem desvio de rima, sem rigidez de nuca. Musculatura cervical tensa e dolorosa à palpação.', key: true },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Ritmo regular em 2 tempos, sem sopros ou galope. Sem estase jugular. Pulsos palpáveis e simétricos nos quatro membros.', key: true },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Murmúrio vesicular presente bilateralmente, sem estertores.' },
      { id: 'edema', label: 'Extremidades', finding: 'Sem edema, boa perfusão periférica.' },
    ],
    exams: {
      ecg: { result: 'Ritmo sinusal, FC 84 bpm. Sem alterações isquêmicas agudas.', relevance: 'useful' },
      bun_creatinine: { result: 'Ureia 34 mg/dL · Creatinina 0,9 mg/dL.', relevance: 'useful' },
      urine_dipstick: { result: 'Sem proteinúria, sem hematúria.', relevance: 'useful' },
      urinalysis: { result: 'Sem proteinúria, sem hematúria.', relevance: 'neutral' },
      capillary_glucose: { result: '104 mg/dL.', relevance: 'neutral' },
      troponin: { result: 'Negativa.', relevance: 'unnecessary', note: 'Sem dor torácica, dispneia ou alteração no ECG, não há por que dosar marcadores de necrose miocárdica.' },
      chest_xray: { result: 'Área cardíaca e campos pulmonares sem alterações.', relevance: 'unnecessary' },
      head_ct: { result: 'Sem alterações.', relevance: 'unnecessary', note: 'Cefaleia tensional sem déficit focal nem sinais de alarme: imagem não muda a conduta.' },
    },
    diagnosis: {
      options: [
        { id: 'pseudocrise', label: 'Pseudocrise hipertensiva (PA elevada por dor e estresse, sem lesão aguda de órgão-alvo, em hipertensa sem tratamento regular)', kind: 'correct' },
        { id: 'urgencia', label: 'Urgência hipertensiva (PA muito elevada sem lesão aguda de órgão-alvo, com redução gradual da PA em 24–48 h)', kind: 'acceptable' },
        { id: 'encefalopatia', label: 'Emergência hipertensiva: encefalopatia hipertensiva (cefaleia, confusão mental e lesão cerebral aguda pela PA elevada)', kind: 'plausible' },
        { id: 'hsa', label: 'Hemorragia subaracnóidea (cefaleia súbita e intensa, a pior da vida, com PA elevada em resposta ao sangramento)', kind: 'plausible' },
        { id: 'sca', label: 'Emergência hipertensiva com síndrome coronariana aguda (lesão miocárdica aguda associada à PA elevada)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'calma_analgesia', label: 'Repouso em ambiente calmo, analgésico para a cefaleia e nova medida da PA; retomar o anti-hipertensivo oral de uso habitual, orientar adesão e garantir reavaliação precoce na UBS.', kind: 'correct' },
        { id: 'nifedipina_sl', label: 'Nifedipina de liberação rápida 10 mg (cápsula) sublingual para baixar a PA agora, nova medida da PA em 30 minutos e alta com a receita do anti-hipertensivo.', kind: 'plausible', harmful: true },
        { id: 'nitroprussiato', label: 'Sala de emergência com nitroprussiato de sódio EV a 0,5 mcg/kg/min em bomba de infusão, monitorização contínua da PA e titulação até normalizar a pressão.', kind: 'clearly-wrong', harmful: true },
        { id: 'internar_tc', label: 'Internar para tomografia de crânio, fundo de olho, função renal e investigação de hipertensão secundária antes de retomar o anti-hipertensivo oral.', kind: 'plausible' },
        { id: 'alta_sem_seguimento', label: 'Liberar assim que a PA baixar, com analgésico para a cefaleia, sem ajustar o tratamento anti-hipertensivo, sem orientar adesão nem marcar retorno.', kind: 'clearly-wrong' },
      ],
    },
    // TODO(medical review): the guideline gives "early outpatient follow-up (7 days)" for hypertensive urgency (Quadro 13.2);
    // it gives no follow-up interval for pseudocrisis, so the case says only "reavaliação precoce". Chapter 13 describes
    // pseudocrisis as managed with rest, analgesics or tranquilizers; resuming the usual oral drug is inferred from
    // "hipertensos tratados e não controlados" and non-adherence, not stated as a step. Confirm the wording.
    teaching: 'A gravidade não é dada pelo número da PA, e sim pela presença de lesão aguda e progressiva de órgão-alvo (LOA). Sem dor torácica, dispneia, déficit neurológico ou alteração visual, e com exame normal, não há emergência hipertensiva. A pseudocrise é a elevação da PA diante de dor, evento emocional ou desconforto, comum em hipertensos tratados e não controlados: conduz-se com repouso em ambiente calmo, analgésico ou tranquilizante, e medidas repetidas da PA. A nifedipina de liberação rápida é proscrita, porque provoca queda rápida e acentuada da PA e pode causar isquemia tecidual. O que muda o prognóstico aqui é retomar o tratamento regular: a losartana tinha acabado há dez dias.',
    references: [
      'Barroso WKS, Rodrigues CIS, Bortolotto LA, et al. Diretrizes Brasileiras de Hipertensão Arterial – 2020. Arq Bras Cardiol. 2021;116(3):516–658. Capítulo 13: Crise hipertensiva.',
    ],
  },

  {
    id: 'im-ischemic-stroke-window',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['hospital'],
    difficulty: 3,
    timeCritical: { minutes: 30, reason: 'No AVC isquêmico, a alteplase só pode ser infundida até 4 h 30 min do início dos sintomas: cada minuto de atraso reduz o benefício.' },
    patient: {
      name: 'Antônio Pereira', age: '67 anos', sex: 'M',
      look: { skin: '#c98e66', hair: '#cfcfcf', shirt: '#4d6fa3', figure: 'm', build: 'elder' },
      companion: { name: 'Luciana (filha)', look: { skin: '#c98e66', hair: '#2b1b12', shirt: '#d9536f', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: '“Caiu no sofá, não fala direito e o braço direito não mexe.”',
      priority: 'red',
      vitals: { PA: '172/96 mmHg', FC: '96 bpm (irregular)', FR: '18 irpm', Tax: '36,5 °C', SpO2: '96%' },
      note: 'Trazido pela filha de carro. Escala de Cincinnati positiva (queda facial, fraqueza no braço, fala anormal). Glicemia ainda não medida.',
    },
    opening: '(filha) Doutor(a), pelo amor de Deus, meu pai tá com a boca torta e não consegue falar! Ele tava ótimo ontem!',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Quando isso começou?', a: '(filha) Eu cheguei na casa dele umas nove horas e ele já tava assim, caído de lado no sofá. Não sei quando começou, eu não tava lá.', key: true },
      { id: 'visto_bem', cat: 'HDA', q: 'Quem foi a última pessoa que viu ele bem? A que horas?', a: '(filha, liga para a mãe) Minha mãe disse que tomou café com ele às sete e meia, ele tava normal, conversando, reclamando do preço do pão. Ela saiu pra feira logo depois. Agora são nove e quarenta.', requires: 'inicio', key: true },
      { id: 'remedios', cat: 'Medicações', q: 'Quais remédios ele usa?', a: '(filha) Um da pressão, um do diabetes e um “pra afinar o sangue”.', key: true },
      { id: 'afinar', cat: 'Medicações', q: 'Qual é o remédio “pra afinar o sangue”? Tem a caixa ou a receita?', a: '(filha, mostra foto no celular) É esse aqui: “AAS 100 mg”. Varfarina eu nunca vi lá em casa. Injeção na barriga também não.', requires: 'remedios', key: true },
      { id: 'sangramento', cat: 'Antecedentes', q: 'Ele fez cirurgia, teve sangramento ou bateu a cabeça recentemente? Já teve derrame?', a: '(filha) Não. Cirurgia só a da vesícula, faz mais de dez anos. Derrame nunca teve. Não caiu nem bateu a cabeça, o sofá é baixinho.', key: true },
      { id: 'convulsao', cat: 'HDA', q: 'Alguém viu ele se debater, ter convulsão? Reclamou de dor de cabeça forte?', a: '(filha) Não tava se debatendo, não. Dor de cabeça ele não consegue me dizer.' },
      { id: 'comorbidades', cat: 'Antecedentes', q: 'Que doenças ele tem?', a: '(filha) Pressão alta e diabetes. O médico do posto falou uma vez que o coração dele “batia descompassado”, mas ele não voltou pra ver isso.' },
      { id: 'funcional', cat: 'Antecedentes', q: 'Como ele era antes disso? Fazia as coisas sozinho?', a: '(filha) Tudo sozinho. Vai na padaria, joga dominó na praça, cuida do quintal.' },
    ],
    physical: [
      { id: 'neuro', label: 'Neurológico (NIHSS)', finding: 'Alerta. Afasia de expressão: entende comandos simples, emite poucas palavras. Desvio de rima para a esquerda, hemiparesia direita de predomínio braquiofacial, hipoestesia à direita. NIHSS 12.', key: true },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Ritmo irregular, sem sopros. Pulsos presentes e simétricos.', key: true },
      { id: 'pa_bracos', label: 'PA nos dois braços', finding: 'Direito 170/96 mmHg · Esquerdo 172/94 mmHg.' },
      { id: 'cabeca', label: 'Cabeça e pescoço', finding: 'Sem sinais de trauma. Sem rigidez de nuca.' },
    ],
    exams: {
      capillary_glucose: { result: '142 mg/dL.', relevance: 'key', note: 'Hipoglicemia pode imitar um AVC e tem de ser excluída na chegada.' },
      head_ct: { result: 'TC de crânio sem contraste: sem hemorragia intracraniana. Sem hipodensidade precoce em mais de 1/3 do território da artéria cerebral média.', relevance: 'key' },
      ecg: { result: 'Fibrilação atrial, resposta ventricular de 92 bpm. Sem supradesnivelamento de ST.', relevance: 'useful' },
      cbc: { result: 'Hb 14,1 g/dL · Leucócitos 8.200/mm³ · Plaquetas 214.000/mm³.', relevance: 'useful', note: 'Sem história ou suspeita de plaquetopenia e sem anticoagulante, não é preciso esperar o resultado para iniciar a trombólise.' },
      bun_creatinine: { result: 'Ureia 38 mg/dL · Creatinina 1,0 mg/dL.', relevance: 'neutral' },
      electrolytes: { result: 'Na 139 mEq/L · K 4,2 mEq/L · Cl 102 mEq/L.', relevance: 'neutral' },
      troponin: { result: 'Negativa.', relevance: 'neutral' },
      csf: { result: 'Punção não realizada pela equipe: atrasa a tomografia, e punção lombar recente é contraindicação relativa à trombólise.', relevance: 'unnecessary', harmful: true },
      chest_xray: { result: 'Sem alterações.', relevance: 'unnecessary' },
      abdominal_us: { result: 'Sem alterações significativas.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'avci_janela', label: 'AVC isquêmico agudo dentro da janela de trombólise (menos de 4,5 h)', kind: 'correct' },
        { id: 'avch', label: 'AVC hemorrágico (hematoma intraparenquimatoso hipertensivo)', kind: 'plausible' },
        { id: 'ait', label: 'Ataque isquêmico transitório (déficit com resolução espontânea)', kind: 'clearly-wrong' },
        { id: 'hipoglicemia', label: 'Hipoglicemia com déficit focal (imita AVC e reverte com glicose)', kind: 'plausible' },
        { id: 'enxaqueca', label: 'Migrânea com aura (déficit transitório associado à cefaleia)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'protocolo_avc', label: 'Acionar o protocolo de AVC: avaliação do neurologista, TC de crânio sem contraste imediata e, sem hemorragia e com menos de 4,5 h do início, trombólise EV com alteplase (PA abaixo de 185/110 mmHg); jejum e monitorização contínua por 24 h.', kind: 'correct' },
        { id: 'baixar_pa', label: 'Normalizar a PA (abaixo de 140/90 mmHg) com anti-hipertensivo EV antes de qualquer outra medida; só então TC de crânio sem contraste e avaliação do neurologista para decidir a trombólise com alteplase.', kind: 'plausible', harmful: true },
        // TODO(medical review): tagged clearly wrong because it gives full-dose heparin before the CT excludes bleeding; the AF makes
        // it tempting, so confirm it should not count as plausible.
        { id: 'heparina', label: 'Heparina não fracionada em dose plena (80 UI/kg em bolus) já na admissão, por causa da fibrilação atrial; TC de crânio sem contraste e internação em unidade de AVC com monitorização contínua por 24 h.', kind: 'clearly-wrong', harmful: true },
        { id: 'aas_enfermaria', label: 'TC de crânio sem contraste e, sem hemorragia, AAS 300 mg, internação em enfermaria e reavaliação neurológica no dia seguinte; sem trombólise, porque o paciente já usa AAS em casa.', kind: 'plausible' },
        { id: 'aguardar_rm', label: 'Internar, solicitar ressonância magnética de crânio e aguardar o laudo para confirmar a isquemia antes de decidir o tratamento; coagulograma completo e monitorização contínua enquanto isso.', kind: 'clearly-wrong' },
      ],
    },
    teaching: 'Déficit focal de instalação súbita é AVC até prova em contrário, e o relógio começa na última vez em que o paciente foi visto bem: aqui, 7h30, pouco mais de 2 horas antes. Glicemia capilar (hipoglicemia imita AVC) e TC de crânio sem contraste (exclui hemorragia) são os exames que liberam a decisão. Pelo PCDT do Ministério da Saúde, a alteplase deve ser infundida em até 4 h 30 min do início dos sintomas, com avaliação do neurologista e imagem sem hemorragia; PA acima de 185/110 mmHg que não responde ao tratamento contraindica a trombólise. Uso prévio de antiagregante (AAS) não é contraindicação, e o coagulograma só precisa ser aguardado em quem usa anticoagulante ou tem suspeita de coagulopatia. Reduzir a PA de forma agressiva não é a meta: a diretriz brasileira recomenda apenas trazê-la para menos de 185/110 mmHg antes do trombolítico. Heparina em dose terapêutica e punção lombar recente entram nas contraindicações à trombólise: fazê-las na admissão tira do paciente o tratamento que muda o desfecho.',
    references: [
      'Brasil. Ministério da Saúde. Protocolo Clínico e Diretrizes Terapêuticas do Acidente Vascular Cerebral Isquêmico Agudo. Portaria Conjunta SECTICS/SAES/MS nº 29, de 12 de dezembro de 2023.',
      'Barroso WKS, Rodrigues CIS, Bortolotto LA, et al. Diretrizes Brasileiras de Hipertensão Arterial – 2020. Arq Bras Cardiol. 2021;116(3):516–658. Seção 13.7.1: Acidente vascular encefálico isquêmico.',
    ],
  },

  {
    id: 'im-leptospirosis-warning-signs',
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['upa', 'hospital'],
    difficulty: 3,
    patient: {
      name: 'José Ribamar Souza', age: '41 anos', sex: 'M',
      look: { skin: '#8d5a3b', hair: '#1d1410', shirt: '#e0a23c', figure: 'm', build: 'adult' },
    },
    triage: {
      complaint: 'Febre há 6 dias, dor nas pernas, “olho vermelho” e tosse.',
      priority: 'orange',
      vitals: { PA: '100/60 mmHg', FC: '112 bpm', FR: '26 irpm', Tax: '38,6 °C', SpO2: '90%', Peso: '70 kg' },
      note: 'Passou em outro serviço há 3 dias: “virose, pode ser dengue”. Voltou pior.',
    },
    opening: 'Doutor(a), me disseram que era dengue e mandaram beber água. Mas eu não tô aguentando ficar em pé de tanta dor na batata da perna, e agora deu essa tosse.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou?', a: 'De uma hora pra outra: febre alta, dor de cabeça e dor no corpo todo, mas principalmente nas costas e na batata da perna. Faz seis dias.' },
      { id: 'urina', cat: 'Sinais de alarme', q: 'Está urinando normalmente?', a: 'Desde ontem quase nada, doutor(a). E o pouco que sai tá escuro, cor de chá-mate.', key: true },
      { id: 'tosse', cat: 'Sinais de alarme', q: 'Como é a tosse? Tem falta de ar?', a: 'Tosse seca, começou ontem. Canso pra andar até o banheiro.', key: true },
      { id: 'escarro', cat: 'Sinais de alarme', q: 'Saiu sangue na tosse, mesmo que pouco?', a: '(mostra um lenço) Hoje de manhã saiu esse catarrinho com uns fios de sangue. Achei que era de tanto tossir.', requires: 'tosse', key: true },
      { id: 'vomitos', cat: 'Sinais de alarme', q: 'Vomitou? Teve outro sangramento?', a: 'Vomitei umas quatro vezes ontem. Sangramento só esse da tosse.' },
      { id: 'enchente', cat: 'Epidemiologia', q: 'Teve contato com água de enchente, lama, esgoto ou lixo no último mês?', a: 'Rapaz… faz umas duas semanas o canal transbordou e a água entrou em casa, bateu no joelho. Passei dois dias tirando lama, de sandália. Lá é cheio de rato.', key: true },
      { id: 'vizinhos', cat: 'Epidemiologia', q: 'Tem alguém doente em casa ou na rua?', a: 'Tem muita gente com dengue no bairro. Meu cunhado, que ajudou a limpar a casa, também tá com febre.' },
      { id: 'remedios', cat: 'Medicações', q: 'O que tomou para a febre e a dor?', a: 'Dipirona, e uns comprimidos de AAS que tinha em casa.' },
      { id: 'antecedentes', cat: 'Antecedentes', q: 'Tem alguma doença? Bebe?', a: 'Doença nenhuma. Uma cervejinha no fim de semana. Trabalho de pedreiro.' },
    ],
    physical: [
      { id: 'olhos', label: 'Olhos e mucosas', finding: 'Sufusão conjuntival bilateral (hiperemia e edema da conjuntiva). Icterícia discreta de escleras.', key: true },
      { id: 'panturrilhas', label: 'Musculoesquelético', finding: 'Dor intensa à compressão das panturrilhas, bilateral. Dor à palpação da musculatura lombar.', key: true },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Taquipneico (FR 26 irpm), sem cianose. Estertores crepitantes em ambas as bases.', key: true },
      { id: 'hidratacao', label: 'Hidratação e perfusão', finding: 'Desidratado (+/4+), mucosas secas. TEC 3 s. Sem edema.' },
      { id: 'abdome', label: 'Abdome', finding: 'Flácido, doloroso difusamente, fígado palpável a 2 cm do rebordo costal. Sem sinais de irritação peritoneal.' },
      { id: 'pele', label: 'Pele', finding: 'Sem petéquias ou equimoses. Sem exantema.' },
    ],
    exams: {
      cbc: { result: 'Hb 12,0 g/dL · Leucócitos 14.800/mm³ com neutrofilia e desvio à esquerda · Plaquetas 78.000/mm³.', relevance: 'key', note: 'Leucocitose com desvio à esquerda ajuda a separar leptospirose de infecção viral aguda, como a dengue.' },
      bun_creatinine: { result: 'Ureia 118 mg/dL · Creatinina 3,2 mg/dL.', relevance: 'key' },
      electrolytes: { result: 'Na 133 mEq/L · K 3,1 mEq/L · Cl 99 mEq/L.', relevance: 'useful', note: 'Potássio normal ou baixo apesar da insuficiência renal é típico da leptospirose.' },
      chest_xray: { result: 'Infiltrado alveolar bilateral, predominando em bases.', relevance: 'useful' },
      blood_gas: { result: 'Gasometria arterial em ar ambiente: pH 7,30 · pO2 56 mmHg · pCO2 30 mmHg · HCO3 15 mEq/L.', relevance: 'useful' },
      liver_enzymes: { result: 'TGO 142 U/L · TGP 96 U/L.', relevance: 'useful', note: 'Na leptospirose as transaminases sobem pouco (em geral menos de 500), com TGO maior que TGP.' },
      urinalysis: { result: 'Densidade baixa, proteinúria, hematúria microscópica e leucocitúria.', relevance: 'neutral' },
      blood_culture: { result: 'Coletada. Resultado em 24–72 h.', relevance: 'neutral' },
      lactate: { result: 'Lactato 2,6 mmol/L.', relevance: 'neutral' },
      ecg: { result: 'Taquicardia sinusal, sem arritmias.', relevance: 'neutral' },
      rapid_dengue: { result: 'NS1 negativo · IgM não reagente.', relevance: 'neutral' },
      tourniquet_test: { result: 'Negativa.', relevance: 'neutral' },
      rapid_covid: { result: 'Negativo.', relevance: 'unnecessary' },
      abdominal_us: { result: 'Hepatomegalia leve. Rins de tamanho normal, sem dilatação de vias urinárias.', relevance: 'unnecessary' },
      head_ct: { result: 'Sem alterações.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'lepto_grave', label: 'Leptospirose com sinais de alerta (comprometimento renal e pulmonar)', kind: 'correct' },
        { id: 'lepto_precoce', label: 'Leptospirose em fase precoce (septicêmica), sem sinais de alerta', kind: 'acceptable' },
        { id: 'dengue_c', label: 'Dengue com sinais de alarme (Grupo C), com dor abdominal e hepatomegalia', kind: 'plausible' },
        { id: 'pac', label: 'Pneumonia adquirida na comunidade com sepse de foco pulmonar', kind: 'plausible' },
        { id: 'hepatite', label: 'Hepatite viral aguda (forma ictérica, vírus A ou B)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'internar_atb_ev', label: 'Internar com solicitação de UTI; antibiótico EV já (penicilina G cristalina 1,5 milhão UI de 6/6 h ou ceftriaxona 1–2 g/dia, por pelo menos 7 dias); oxigênio; hidratação cautelosa com controle de diurese, ureia e creatinina e diálise precoce se a oligúria persistir; colher sorologia e notificar.', kind: 'correct' },
        { id: 'alta_vo', label: 'Alta com doxiciclina 100 mg VO de 12/12 h por 5 a 7 dias (ou amoxicilina), sintomáticos sem AAS, hidratação oral e retorno em 48 h com ureia, creatinina e hemograma; colher sorologia e notificar.', kind: 'clearly-wrong', harmful: true },
        { id: 'hidratacao_vigorosa', label: 'Tratar como dengue com sinais de alarme: leito de observação e hidratação venosa vigorosa, com expansões de 20 mL/kg repetidas até melhorar a diurese, sem antibiótico; colher sorologias para dengue e leptospirose e notificar.', kind: 'plausible', harmful: true },
        { id: 'sintomaticos', label: 'Tratar em casa com sintomáticos: AAS para febre e mialgia, hidratação oral abundante e repouso; sem antibiótico por ser quadro viral, colher sorologia e retornar em 48 h ou se surgir sangramento.', kind: 'clearly-wrong', harmful: true },
        { id: 'aguardar_sorologia', label: 'Internar com solicitação de UTI, oxigênio, hidratação cautelosa com controle de diurese, ureia e creatinina e diálise se a oligúria persistir; colher sorologia, notificar e aguardar a confirmação laboratorial antes de iniciar a penicilina G cristalina EV.', kind: 'plausible' },
      ],
    },
    teaching: 'Febre, cefaleia e mialgia (sobretudo em panturrilhas) após contato com água de enchente definem caso suspeito de leptospirose; a sufusão conjuntival reforça. Oligúria, tosse com taquipneia, escarro hemoptoico e icterícia são sinais de alerta: basta um para indicar internação, antibiótico e suporte dirigido a pulmões e rins. Escarro hemoptoico, infiltrado pulmonar, hipoxemia (pO2 abaixo de 60 mmHg em ar ambiente) e insuficiência renal aguda são critérios de UTI, e a hipoxemia indica oxigênio. Na fase tardia o antibiótico é venoso (penicilina cristalina, ampicilina, ceftriaxona ou cefotaxima) por pelo menos 7 dias, e não se espera a sorologia para começar; o esquema oral ambulatorial é só para quem não tem sinais de alerta. Entre os sintomáticos, evita-se o AAS. Com pulmão comprometido, a hidratação é cautelosa, porque o excesso de volume piora a função pulmonar, e a diálise deve ser precoce na insuficiência renal oligúrica. Leucocitose com desvio à esquerda ajuda a separar o quadro de uma infecção viral aguda como a dengue; o potássio normal ou baixo com creatinina alta distingue a leptospirose de outras causas infecciosas de insuficiência renal aguda. Todo caso suspeito é notificado.',
    references: [
      'Brasil. Ministério da Saúde. Secretaria de Vigilância em Saúde. Leptospirose: diagnóstico e manejo clínico. Brasília: Ministério da Saúde, 2014.',
    ],
  },
];
