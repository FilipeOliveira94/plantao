// Pediatric ICU cases. Patients arrive from the ED or bed-placement center with a handoff note.
// Player-facing text is pt-BR by design.

export default [
  {
    id: 'picu-septic-shock',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    timeCritical: { minutes: 30, reason: 'No choque séptico pediátrico, antibiótico e ressuscitação volêmica devem começar na primeira hora; cada atraso aumenta a mortalidade.' },
    patient: {
      name: 'Davi Martins', age: '3 anos', sex: 'M',
      look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#cdd5df', build: 'child', inBed: true },
      companion: { name: 'Renata (mãe)', look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#8d6cab', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: febre, manchas arroxeadas e sonolência.',
      priority: 'red',
      vitals: { FC: '182 bpm', FR: '42 irpm', PA: '68/38 mmHg', Tax: '39,6 °C', SpO2: '93%', TEC: '4 s', Peso: '14 kg' },
      note: 'Chegou da emergência com acesso periférico único.',
    },
    previousNote: {
      title: 'Passagem de caso — Emergência Pediátrica (Dr. Rafael)',
      text: 'Pré-escolar, previamente hígido, febre há 10 h. Manchas que “se espalharam em 2 horas”. Mãe refere sonolência. Puncionado 1 acesso periférico 22G. Ainda sem antibiótico e sem expansão: “a vaga saiu, mandei subir direto”.',
    },
    opening: '(mãe) Ele tava bem ontem, doutor(a)… hoje acordou com febre e essas manchinhas foram aparecendo. Agora não quer nem abrir o olho.',
    questions: [
      { id: 'evolucao', cat: 'HDA', q: 'Quando as manchas apareceram e como evoluíram?', a: '(mãe) Umas duas, três horas atrás era só uma pintinha na perna. Agora tá na barriga, no braço…', key: true },
      { id: 'diurese', cat: 'Sinais de alarme', q: 'Quando urinou pela última vez?', a: '(mãe) De manhã cedo. Depois disso a fralda tá seca.', key: true },
      { id: 'vomito', cat: 'HDA', q: 'Vomitou? Teve convulsão? Reclamou de dor de cabeça ou no pescoço?', a: '(mãe) Vomitou duas vezes. Convulsão não. Reclamou que doía a perna.' },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinação em dia? Tomou meningocócica?', a: '(mãe) A caderneta tá em casa… acho que faltou um reforço, a gente mudou de cidade.', key: true },
      { id: 'contato', cat: 'Epidemiologia', q: 'Algum contato com caso de meningite?', a: '(mãe) Não que eu saiba. Ele vai na creche.' },
      { id: 'alergia', cat: 'Antecedentes', q: 'Tem alergia a medicamentos?', a: '(mãe) Não tem.', key: true },
      { id: 'comorb', cat: 'Antecedentes', q: 'Tem alguma doença ou usa remédio contínuo?', a: '(mãe) Nada. Só dei dipirona pra febre.' },
    ],
    physical: [
      { id: 'pele', label: 'Pele', finding: 'Petéquias e púrpura em tronco e membros, algumas confluentes, que não desaparecem à vitropressão. Extremidades frias, pele moteada.', key: true },
      { id: 'perfusao', label: 'Perfusão e pulsos', finding: 'Pulsos periféricos finos, centrais presentes. TEC 4 s.', key: true },
      { id: 'neuro', label: 'Neurológico', finding: 'Sonolento, desperta com estímulo doloroso. Pupilas isocóricas e fotorreagentes. Rigidez de nuca duvidosa.' },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Taquipneico, sem esforço importante, murmúrio presente bilateralmente.' },
    ],
    exams: {
      lactate: { result: 'Lactato 5,2 mmol/L.', relevance: 'useful' },
      blood_gas: { result: 'pH 7,24 · pCO2 30 · HCO3 13 · BE −13.', relevance: 'useful' },
      blood_culture: { result: 'Coletada antes do antibiótico. Resultado em 24–72 h.', relevance: 'key' },
      capillary_glucose: { result: '64 mg/dL.', relevance: 'key' },
      cbc: { result: 'Leucócitos 3.200/mm³ · Plaquetas 68.000/mm³ · Hb 10,8 g/dL.', relevance: 'useful' },
      csf: { result: 'Punção não realizada: contraindicada no momento (instabilidade hemodinâmica e plaquetopenia).', relevance: 'unnecessary', harmful: true },
      head_ct: { result: 'Transporte para tomografia em paciente instável — exame adiado pela equipe.', relevance: 'unnecessary', harmful: true },
    },
    diagnosis: {
      correct: 'choque_meningo',
      options: [
        { id: 'choque_meningo', label: 'Choque séptico — provável doença meningocócica (púrpura fulminante)', kind: 'correct' },
        { id: 'hsp', label: 'Púrpura de Henoch-Schönlein (vasculite por IgA com púrpura palpável)', kind: 'clearly-wrong' },
        { id: 'pti', label: 'Púrpura trombocitopênica imune aguda (pós-viral, com plaquetopenia)', kind: 'plausible' },
        { id: 'dengue', label: 'Dengue grave — choque por extravasamento plasmático na fase crítica', kind: 'plausible' },
        { id: 'hipovol', label: 'Choque hipovolêmico por gastroenterite aguda com desidratação grave', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'ssc',
      options: [
        { id: 'ssc', label: 'O2, 2º acesso (IO se necessário), bolus de cristaloide 10–20 mL/kg com reavaliação a cada bolus, corrigir glicemia, ceftriaxona EV na 1ª hora; epinefrina ou norepinefrina se refratário a volume. Precaução para gotículas.', kind: 'correct' },
        { id: 'aguarda_lcr', label: 'Hemocultura e punção lombar antes do antibiótico, para não negativar a cultura; ceftriaxona EV logo após a coleta do líquor; bolus de cristaloide 10–20 mL/kg com reavaliação a cada bolus e precaução para gotículas.', kind: 'plausible', harmful: true },
        { id: 'so_atb', label: 'Ceftriaxona EV na 1ª hora e precaução para gotículas; sem bolus de volume pelo risco de sobrecarga, só soro de manutenção; observar a diurese e reavaliar a perfusão depois do antibiótico.', kind: 'plausible', harmful: true },
        { id: 'cortic_isolado', label: 'Dexametasona EV isolada pela suspeita de meningite e observação na UTI, sem expansão volêmica nem vasopressor; antibiótico só depois da tomografia de crânio e da punção lombar.', kind: 'clearly-wrong', harmful: true },
        { id: 'plaq', label: 'Transfusão de plaquetas e plasma fresco congelado como prioridade inicial, pela púrpura extensa e plaquetopenia; coagulograma, fibrinogênio e D-dímero seriados para acompanhar a CIVD.', kind: 'clearly-wrong' },
      ],
    },
    // TODO(medical review): 'plaq' is not flagged harmful, yet it puts transfusion before antibiotic and fluids in a
    // time-critical case; consider harmful: true (P1-03).
    teaching: 'Febre com púrpura que progride rápido, má perfusão (TEC > 3 s, extremidades frias, pulsos finos), hipotensão e rebaixamento definem choque séptico — a meningococcemia é a principal hipótese. Primeira hora: oxigênio, acesso vascular (IO se preciso), bolus de cristaloide de 10–20 mL/kg titulados por reavaliação (atenção a sinais de sobrecarga), hemocultura sem atrasar o antibiótico e cefalosporina de 3ª geração. Epinefrina ou norepinefrina se o choque persiste após volume. Punção lombar está contraindicada na instabilidade hemodinâmica e na coagulopatia. Hipoglicemia deve ser corrigida. Notificação compulsória e quimioprofilaxia dos contactantes.',
    references: [
      'Weiss SL, et al. Surviving Sepsis Campaign International Guidelines for the Management of Septic Shock and Sepsis-Associated Organ Dysfunction in Children. Pediatr Crit Care Med. 2020;21(2):e52–e106.',
      'Brasil. Ministério da Saúde. Guia de Vigilância em Saúde — Doença meningocócica. 6. ed. 2023.',
    ],
  },

  {
    id: 'picu-dka',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    patient: {
      name: 'Isabela Nunes', age: '10 anos', sex: 'F',
      look: { skin: '#f1cda9', hair: '#3a2416', shirt: '#cdd5df', build: 'child', inBed: true },
      companion: { name: 'Fernando (pai)', look: { skin: '#e0b48f', hair: '#3a2416', shirt: '#2a9d8f', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: vômitos, dor abdominal, respiração “cansada”.',
      priority: 'red',
      vitals: { FC: '128 bpm', FR: '34 irpm', PA: '102/64 mmHg', Tax: '36,8 °C', SpO2: '99%', HGT: '485 mg/dL', Peso: '30 kg', Glasgow: '14' },
      note: 'Hálito cetônico. Emergência já colheu gasometria.',
    },
    previousNote: {
      title: 'Passagem de caso — UPA (Dra. Simone)',
      text: 'Escolar, sem doenças prévias. Três semanas de “muita sede e muito xixi”, perdeu ~3 kg. Há 1 dia com vômitos e dor abdominal. HGT “HI” no aparelho da UPA. Feito SF 0,9% 10 mL/kg. Sem insulina ainda.',
    },
    opening: '(pai) Ela tava bebendo água igual um passarinho, doutor(a), levantava de noite pra fazer xixi… a gente achou que era o calor.',
    questions: [
      { id: 'poli', cat: 'HDA', q: 'Há quanto tempo a sede e o xixi aumentaram? Perdeu peso?', a: '(pai) Umas três semanas. As roupas ficaram largas. Voltou a fazer xixi na cama, coisa que não fazia há anos.', key: true },
      { id: 'cefaleia', cat: 'Sinais de alarme', q: 'Ela reclama de dor de cabeça? Está mais confusa?', a: '(Isabela) Um pouco de dor de cabeça… (pai) Ela tá mais devagar pra responder.', key: true },
      { id: 'vomitos', cat: 'HDA', q: 'Quantas vezes vomitou?', a: '(pai) Desde ontem, umas oito vezes.' },
      { id: 'familia', cat: 'Antecedentes', q: 'Alguém na família tem diabetes ou doença autoimune?', a: '(pai) Minha mãe tem diabetes, mas é daquele de comprimido. A mãe dela tem hipotireoidismo.' },
      { id: 'meds', cat: 'Medicações', q: 'Usa algum remédio?', a: '(pai) Nada. Dei soro caseiro, “isotônico” e água de coco pra hidratar.' },
      { id: 'infeccao', cat: 'HDA', q: 'Teve febre ou alguma infecção recente?', a: '(pai) Uma gripe há um mês, só.' },
    ],
    physical: [
      { id: 'resp', label: 'Padrão respiratório', finding: 'Respiração profunda e rápida (Kussmaul), hálito cetônico. Pulmões limpos.', key: true },
      { id: 'hidratacao', label: 'Hidratação e perfusão', finding: 'Mucosas secas, olhos fundos, TEC 3 s. Desidratação estimada moderada (~7%).' },
      { id: 'neuro', label: 'Neurológico', finding: 'Glasgow 14 (confusa). Pupilas isocóricas. Sem papiledema à fundoscopia.', key: true },
      { id: 'abdome', label: 'Abdome', finding: 'Dor difusa à palpação, sem defesa localizada.' },
    ],
    exams: {
      blood_gas: { result: 'pH 7,08 · pCO2 18 mmHg · HCO3 6 mEq/L · BE −22.', relevance: 'key' },
      blood_ketones: { result: 'Beta-hidroxibutirato 5,8 mmol/L.', relevance: 'key' },
      electrolytes: { result: 'Na 131 mEq/L · K 5,0 mEq/L · Cl 98 mEq/L.', relevance: 'key', note: 'Potássio sérico normal/alto esconde déficit corporal total; cai com a insulina.' },
      capillary_glucose: { result: '485 mg/dL.', relevance: 'neutral' },
      bun_creatinine: { result: 'Ureia 52 mg/dL · Creatinina 0,9 mg/dL.', relevance: 'useful' },
      cbc: { result: 'Leucocitose 18.000/mm³ (comum na CAD por estresse).', relevance: 'neutral' },
      head_ct: { result: 'Sem alterações.', relevance: 'unnecessary', note: 'TC não deve atrasar o tratamento de suspeita de edema cerebral.' },
    },
    diagnosis: {
      correct: 'cad_grave',
      options: [
        { id: 'cad_grave', label: 'Cetoacidose diabética grave — abertura de DM1', kind: 'correct' },
        { id: 'cad_leve', label: 'Cetoacidose diabética leve — abertura de DM1', kind: 'plausible' },
        { id: 'ehh', label: 'Estado hiperglicêmico hiperosmolar — abertura de DM2', kind: 'plausible' },
        { id: 'gea', label: 'Gastroenterite aguda com desidratação moderada', kind: 'clearly-wrong' },
        { id: 'apendicite', label: 'Apendicite aguda com hiperglicemia de estresse', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'ispad',
      options: [
        { id: 'ispad', label: 'Completar expansão (SF 0,9% 10–20 mL/kg), repor déficit em 24–48 h; insulina regular EV 0,05–0,1 U/kg/h após a expansão inicial, sem bolus; potássio no soro conforme K e diurese; glicemia horária e vigilância de edema cerebral.', kind: 'correct' },
        { id: 'bic', label: 'Bicarbonato de sódio EV para corrigir o pH abaixo de 7,1, junto com a expansão de SF 0,9% 10–20 mL/kg e a insulina regular EV contínua; potássio no soro conforme K e diurese; glicemia horária.', kind: 'plausible', harmful: true },
        // TODO(medical review): tagged clearly wrong (P1-10) because it gives insulin before any fluid, skips the expansion
        // and holds potassium; older protocols used an insulin bolus, so confirm it should not count as plausible.
        { id: 'bolus_insulina', label: 'Bolus de insulina regular EV antes da hidratação, para baixar a glicemia rapidamente, seguido de infusão contínua; soro de manutenção sem expansão; potássio só quando o K sérico cair; controle de glicemia capilar.', kind: 'clearly-wrong', harmful: true },
        { id: 'sc_alta', label: 'Insulina regular subcutânea conforme a glicemia capilar e transferência para a enfermaria, com hidratação oral livre, dieta para diabético, controle de cetonúria e glicemia antes das refeições.', kind: 'clearly-wrong', harmful: true },
        { id: 'restricao', label: 'Restrição hídrica a 2/3 da manutenção para prevenir edema cerebral, sem completar a expansão; insulina regular EV contínua após a primeira hora, potássio no soro conforme K e diurese.', kind: 'plausible', harmful: true },
      ],
    },
    teaching: 'Hiperglicemia, cetonemia e acidose (pH < 7,1 ou HCO3 < 5 = CAD grave) em criança com poliúria, polidipsia e emagrecimento: abertura de DM1. Pela ISPAD 2022, a expansão inicial é de 10–20 mL/kg de cristaloide e o déficit restante é reposto em 24–48 h. A insulina regular EV contínua (0,05–0,1 U/kg/h) começa após a expansão inicial, sem bolus. O potássio entra no soro precocemente, porque a insulina o desloca para dentro das células. Bicarbonato não é recomendado de rotina e está associado a edema cerebral. Cefaleia, rebaixamento, bradicardia e hipertensão sugerem edema cerebral: manitol ou salina hipertônica sem esperar a TC.',
    references: [
      'Glaser N, et al. ISPAD Clinical Practice Consensus Guidelines 2022: Diabetic ketoacidosis and hyperglycemic hyperosmolar state. Pediatr Diabetes. 2022;23(7):835–856.',
      'Kuppermann N, et al. Clinical Trial of Fluid Infusion Rates for Pediatric Diabetic Ketoacidosis (PECARN FLUID). N Engl J Med. 2018;378:2275–2287.',
    ],
  },

  {
    id: 'picu-severe-bronchiolitis',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 2,
    patient: {
      name: 'Miguel Tavares', age: '6 semanas', sex: 'M',
      look: { skin: '#f3d2b3', hair: '#5a3a22', shirt: '#cdd5df', build: 'infant', inBed: true },
      companion: { name: 'Larissa (mãe)', look: { skin: '#f3d2b3', hair: '#5a3a22', shirt: '#e76f51', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: desconforto respiratório e pausa respiratória em casa.',
      priority: 'red',
      vitals: { FC: '178 bpm', FR: '72 irpm', Tax: '37,9 °C', SpO2: '86% (ar ambiente)', Peso: '3,9 kg' },
      note: 'Ex-prematuro de 34 semanas.',
    },
    previousNote: {
      title: 'Passagem de caso — Enfermaria Pediátrica (Dra. Beatriz)',
      text: 'Lactente internado ontem com bronquiolite. Piora progressiva do esforço, aceitação de < 50% das mamadas e um episódio de apneia com queda de saturação há 1 h, revertido com estímulo. Em cateter nasal 2 L/min, SpO2 89%.',
    },
    opening: '(mãe) Ele ficou molinho e parou de respirar no meu colo… eu sacudi e ele voltou. Por favor, olha ele.',
    questions: [
      { id: 'apneia', cat: 'Sinais de alarme', q: 'Quanto tempo durou a pausa? Ficou roxo?', a: '(mãe) Pareceu uma eternidade… uns segundos. Ficou com a boca roxinha.', key: true },
      { id: 'mamada', cat: 'Sinais de alarme', q: 'Como está mamando?', a: '(mãe) Quase nada desde ontem. Pega o peito e solta, cansa.', key: true },
      { id: 'tosse', cat: 'HDA', q: 'A tosse vem em acessos, com guincho no final?', a: '(mãe) Não… é mais o cansaço. Tosse tem, com catarro.', key: true },
      { id: 'vacina_mae', cat: 'Antecedentes', q: 'A senhora tomou a dTpa na gestação? Ele recebeu nirsevimabe ou palivizumabe?', a: '(mãe) A dTpa eu tomei. Esse outro… não sei, ninguém me falou.' },
      { id: 'nascimento', cat: 'Antecedentes', q: 'Como foi o nascimento?', a: '(mãe) Nasceu de 34 semanas, ficou 5 dias na UTI neonatal só pra ganhar peso.' },
      { id: 'contato', cat: 'Epidemiologia', q: 'Alguém doente em casa?', a: '(mãe) Meu outro filho e eu, gripados.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Tiragem subcostal e intercostal importante, batimento de asa nasal, gemência. Sibilos e crepitações difusos.', key: true },
      { id: 'neuro', label: 'Neurológico', finding: 'Hipoativo, reage ao estímulo.' },
      { id: 'hidratacao', label: 'Hidratação', finding: 'Mucosas levemente secas, fontanela normotensa.' },
      { id: 'cardio', label: 'Aparelho cardiovascular', finding: 'Taquicárdico, sem sopros, TEC 2 s, fígado a 2 cm do RCD.' },
    ],
    exams: {
      blood_gas: { result: 'pH 7,26 · pCO2 60 mmHg · HCO3 26 mEq/L (acidose respiratória).', relevance: 'key' },
      chest_xray: { result: 'Hiperinsuflação, atelectasia laminar em lobo superior direito. Sem consolidação lobar.', relevance: 'neutral' },
      cbc: { result: 'Leucócitos 11.000/mm³ sem desvio.', relevance: 'neutral' },
      crp: { result: '9 mg/L.', relevance: 'neutral' },
      capillary_glucose: { result: '82 mg/dL.', relevance: 'useful' },
      blood_culture: { result: 'Coletada. Resultado em 24–72 h.', relevance: 'neutral' },
    },
    diagnosis: {
      correct: 'bva_grave',
      options: [
        { id: 'bva_grave', label: 'Bronquiolite viral aguda grave com insuficiência respiratória e apneia', kind: 'correct' },
        { id: 'coqueluche', label: 'Coqueluche grave do lactente jovem com apneia e hipoxemia', kind: 'plausible' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana com insuficiência respiratória aguda', kind: 'plausible' },
        { id: 'cardiopatia', label: 'Cardiopatia congênita com hiperfluxo pulmonar e insuficiência cardíaca', kind: 'clearly-wrong' },
        { id: 'sepse_neo', label: 'Sepse neonatal tardia com apneia e desconforto respiratório', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'vni',
      options: [
        { id: 'vni', label: 'Suporte não invasivo (cânula nasal de alto fluxo ou CPAP), O2 para SpO2 ≥ 90–92%, aspiração de VAS, hidratação por SNG/EV, monitorização de apneia; IOT se falha.', kind: 'correct' },
        { id: 'nebs', label: 'Adrenalina e salbutamol nebulizados de horário, corticoide sistêmico (prednisolona VO ou metilprednisolona EV) e reavaliação do esforço respiratório após cada nebulização; hidratação EV.', kind: 'plausible' },
        { id: 'atb', label: 'Antibiótico de amplo espectro (ampicilina e gentamicina ou cefalosporina de 3ª geração) como tratamento principal, após hemocultura, PCR e radiografia de tórax.', kind: 'clearly-wrong' },
        { id: 'fisio', label: 'Fisioterapia respiratória de rotina com vibrocompressão e drenagem postural várias vezes ao dia para mobilizar secreções, com oximetria contínua e reavaliação após cada sessão.', kind: 'plausible' },
        { id: 'enfermaria', label: 'Manter na enfermaria com cateter nasal até 2 L/min, aspiração de VAS, dieta por SNG e oximetria contínua; transferir para a UTI só se houver nova apneia.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    // TODO(medical review): the 'sepse_neo' option says "Sepse neonatal tardia" for a 6-week-old, past the neonatal
    // period; confirm whether to reword it (e.g. "sepse bacteriana grave do lactente jovem") (P1-03). P1-10 tags it
    // clearly wrong partly for that age mismatch; recheck the tag if it is reworded.
    teaching: 'Lactente pequeno, ex-prematuro, com apneia, hipoxemia, esforço importante e hipercapnia tem bronquiolite grave com indicação de UTI. Suporte ventilatório não invasivo (CNAF ou CPAP) é a primeira escolha; intubação se falha, apneias recorrentes ou exaustão. Broncodilatadores, corticoides, antibióticos e fisioterapia de rotina não têm benefício. Coqueluche é diagnóstico diferencial importante em menores de 3 meses com apneia.',
    references: [
      'Ralston SL, et al. Clinical Practice Guideline: Bronchiolitis. Pediatrics. 2014;134(5):e1474–e1502.',
      'Franklin D, et al. A Randomized Trial of High-Flow Oxygen Therapy in Infants with Bronchiolitis. N Engl J Med. 2018;378:1121–1131.',
      'Roqué-Figuls M, et al. Chest physiotherapy for acute bronchiolitis in children younger than 2 years. Cochrane Database Syst Rev. 2023.',
    ],
  },

  {
    id: 'picu-status-epilepticus',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    timeCritical: { minutes: 25, reason: 'No estado de mal epiléptico, benzodiazepínico deve ser dado até 5 min de crise; quanto mais longa a crise, mais refratária ela fica.' },
    patient: {
      name: 'Laura Bezerra', age: '2 anos', sex: 'F',
      look: { skin: '#b07a55', hair: '#1c120c', shirt: '#cdd5df', build: 'child', inBed: true },
      companion: { name: 'Wellington (pai)', look: { skin: '#a06a48', hair: '#1c120c', shirt: '#e9c46a', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: crise convulsiva em curso há 15 min.',
      priority: 'red',
      vitals: { FC: '170 bpm', FR: '18 irpm', Tax: '38,7 °C', SpO2: '90%', Peso: '12 kg' },
      note: 'Crise tônico-clônica generalizada. Sem medicação prévia.',
    },
    previousNote: {
      title: 'Ligação da regulação — SAMU',
      text: 'Criança de 2 anos com crise iniciada em casa há ~15 min, ainda em crise. Sem acesso venoso no transporte, sem medicação. Febre e coriza há 1 dia.',
    },
    opening: '(pai) Ela começou a tremer toda e revirar o olho, doutor(a)… não para! Ela nunca teve isso!',
    questions: [
      { id: 'tempo', cat: 'HDA', q: 'Que horas começou exatamente?', a: '(pai) Eu vi no relógio do micro-ondas: 10h05. Agora são 10h20.', key: true },
      { id: 'febre', cat: 'HDA', q: 'Teve febre? Algum sintoma antes?', a: '(pai) Tava com febre e nariz escorrendo desde ontem.' },
      { id: 'trauma', cat: 'Sinais de alarme', q: 'Bateu a cabeça? Pode ter tomado algum remédio ou produto de casa?', a: '(pai) Não caiu. Remédio… a avó toma remédio de pressão, mas fica no alto do armário.', key: true },
      { id: 'previas', cat: 'Antecedentes', q: 'Já teve convulsão antes? Algum problema de desenvolvimento?', a: '(pai) Nunca. Ela anda, fala, tudo normal.' },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Vacinas em dia?', a: '(pai) Em dia.' },
      { id: 'meningite', cat: 'Sinais de alarme', q: 'Estava sonolenta, vomitando ou com manchas antes da crise?', a: '(pai) Não, tava brincando antes. Só a febre.' },
    ],
    physical: [
      { id: 'neuro', label: 'Neurológico', finding: 'Crise tônico-clônica generalizada em curso, desvio do olhar conjugado. Fontanela fechada.', key: true },
      { id: 'via_aerea', label: 'Via aérea e respiração', finding: 'Sialorreia, respiração irregular, SpO2 90% em ar ambiente.', key: true },
      { id: 'pele', label: 'Pele', finding: 'Sem petéquias ou púrpura.' },
      { id: 'cardio', label: 'Circulação', finding: 'Taquicárdica, TEC 2 s, pulsos cheios.' },
    ],
    exams: {
      capillary_glucose: { result: '98 mg/dL.', relevance: 'key' },
      electrolytes: { result: 'Na 137 · K 4,1 · Ca iônico normal.', relevance: 'useful' },
      blood_gas: { result: 'pH 7,28 · pCO2 48 · lactato 3,1 (acidose mista pós-ictal esperada).', relevance: 'neutral' },
      head_ct: { result: 'Paciente ainda em crise: exame não pode ser realizado agora.', relevance: 'unnecessary', harmful: true },
      csf: { result: 'Punção lombar não indicada durante crise ativa.', relevance: 'unnecessary', harmful: true },
      cbc: { result: 'Leucócitos 12.000/mm³.', relevance: 'neutral' },
    },
    diagnosis: {
      correct: 'eme',
      options: [
        { id: 'eme', label: 'Estado de mal epiléptico convulsivo (provável status febril)', kind: 'correct' },
        { id: 'cf_simples', label: 'Crise febril simples (generalizada, em criança de 6 meses a 5 anos)', kind: 'plausible' },
        { id: 'meningite', label: 'Meningoencefalite bacteriana aguda com hipertensão intracraniana', kind: 'plausible' },
        // TODO(medical review): tagged clearly wrong (P1-10) because the bedside glucose of the first step reads 98 mg/dL;
        // hypoglycemia is checked in every seizure, so confirm it should not count as plausible.
        { id: 'hipoglicemia', label: 'Crise convulsiva sintomática aguda por hipoglicemia', kind: 'clearly-wrong' },
        { id: 'perda_folego', label: 'Crise de perda de fôlego cianótica com hipóxia prolongada', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'benzo',
      options: [
        { id: 'benzo', label: 'ABC, O2, glicemia; benzodiazepínico já (midazolam IM/IN/bucal ou diazepam/lorazepam EV), repetir uma vez em 5 min; se persistir, 2ª linha EV: fosfenitoína/fenitoína, levetiracetam ou valproato.', kind: 'correct' },
        { id: 'esperar', label: 'Proteger a via aérea, O2, glicemia e decúbito lateral; aguardar a crise ceder espontaneamente e só medicar se passar de 30 min, quando se define o estado de mal.', kind: 'plausible', harmful: true },
        { id: 'tc_antes', label: 'ABC, O2 e glicemia; tomografia de crânio antes de qualquer medicação, para excluir lesão estrutural pela crise prolongada; depois, benzodiazepínico EV e, se a crise persistir, fenitoína ou levetiracetam EV.', kind: 'clearly-wrong', harmful: true },
        { id: 'fenobarb', label: 'ABC, O2 e glicemia; fenobarbital EV como primeira droga, sem benzodiazepínico; se a crise persistir após a dose, fenitoína EV e, depois, midazolam em infusão contínua.', kind: 'plausible' },
        { id: 'antitermico', label: 'Antitérmico, compressa fria e decúbito lateral, tratando a febre como causa da crise; observar a evolução e só então considerar anticonvulsivante se não ceder.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    // TODO(medical review): the AES guideline (Glauser 2016) lists IV phenobarbital as an alternative initial therapy
    // when none of the recommended benzodiazepines is available. Here IM/IN/buccal midazolam is available, so
    // 'fenobarb' ("without a benzodiazepine") stays a wrong, non-harmful option; confirm (P1-03).
    teaching: 'Crise convulsiva por ≥ 5 min já é tratada como estado de mal epiléptico (t1 da ILAE). Não espere a crise passar: estabilização (via aérea, O2, glicemia) e benzodiazepínico imediato, por via IM, intranasal ou bucal se não houver acesso. Repita uma vez se a crise persistir após 5 min. Depois, droga de 2ª linha EV: fosfenitoína, levetiracetam ou valproato têm eficácia semelhante (estudo ESETT). Não é crise febril simples (> 15 min). Infecção do SNC deve ser considerada após a estabilização.',
    references: [
      'Glauser T, et al. Evidence-Based Guideline: Treatment of Convulsive Status Epilepticus in Children and Adults (American Epilepsy Society). Epilepsy Curr. 2016;16(1):48–61.',
      'Kapur J, et al. Randomized Trial of Three Anticonvulsant Medications for Status Epilepticus (ESETT). N Engl J Med. 2019;381:2103–2113.',
      'Trinka E, et al. A definition and classification of status epilepticus — ILAE Task Force. Epilepsia. 2015;56(10):1515–1523.',
    ],
  },

  {
    id: 'picu-ductal-dependent-chd',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    timeCritical: { minutes: 30, reason: 'Na cardiopatia com fluxo sistêmico dependente do canal arterial, a prostaglandina E1 deve ser iniciada de imediato, sem aguardar o ecocardiograma, para evitar uma deterioração rápida e muitas vezes irreversível.' },
    patient: {
      name: 'RN de Jaqueline (Arthur)', age: '6 dias', sex: 'M',
      look: { skin: '#e2b896', hair: '#4a3020', shirt: '#cdd5df', build: 'infant', inBed: true },
      companion: { name: 'Jaqueline (mãe)', look: { skin: '#e2b896', hair: '#2b1b12', shirt: '#5aa9a3', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: recém-nascido “parou de mamar”, pálido e cansado. Transferido como sepse neonatal.',
      priority: 'red',
      vitals: { FC: '186 bpm', FR: '78 irpm', PA: '48/26 mmHg (braço direito)', Tax: '36,0 °C', SpO2: '96% (capacete de O2 a 60%)', TEC: '5 s', Peso: '3,1 kg' },
      note: 'Chegou do interior em ambulância, com acesso periférico em mão esquerda.',
    },
    previousNote: {
      title: 'Passagem de caso — Hospital Municipal (Dr. Edson)',
      text: 'RN a termo, parto vaginal, Apgar 9/10, alta da maternidade com 48 h, “teste do coraçãozinho normal”. Voltou hoje, com 6 dias, por recusa das mamadas e gemência. Hipótese de sepse neonatal tardia: colhida hemocultura, iniciadas ampicilina e gentamicina, feitas duas expansões de SF 0,9% 10 mL/kg “sem resposta, ficou mais cansado”. Colocado em capacete de O2 a 60%. Não temos ecocardiograma aqui.',
    },
    opening: '(mãe) Ele nasceu tão bem, doutor(a)… mamava direitinho. De anteontem pra cá começou a cansar no peito, largava e suava. Hoje não quis mamar nada e ficou dessa cor.',
    questions: [
      { id: 'evolucao', cat: 'HDA', q: 'Quando ele começou a mudar? Como estava nos primeiros dias?', a: '(mãe) Os três primeiros dias foram normais. No quarto dia começou a respirar rapidinho. Ontem já cansava pra mamar, e hoje amanheceu pálido, gelado.', key: true },
      { id: 'mamadas', cat: 'HDA', q: 'Como ele fica durante a mamada?', a: '(mãe) Pega o peito, dá umas sugadas e larga, ofegante. A cabecinha fica molhada de suor.', key: true },
      { id: 'diurese', cat: 'Sinais de alarme', q: 'Quando trocou a última fralda molhada?', a: '(mãe) De madrugada. De lá pra cá tá sequinha.' },
      { id: 'infeccao', cat: 'HDA', q: 'Ele teve febre? Na gravidez ou no parto houve infecção, bolsa rota por muito tempo?', a: '(mãe) Febre não, ele tá é frio. A bolsa estourou na hora do parto. Eu não tive infecção de urina nem nada, fiz os exames do pré-natal.', key: true },
      { id: 'prenatal', cat: 'Antecedentes', q: 'Como foi o pré-natal? Quantos ultrassons fez?', a: '(mãe) Fiz sete consultas no posto. Ultrassom fiz dois, no começo.' },
      { id: 'morfologico', cat: 'Antecedentes', q: 'Fez o ultrassom morfológico ou algum exame do coração do bebê na gravidez?', a: '(mãe) Esse morfológico não. Lá na minha cidade não tem pelo SUS e particular a gente não pôde pagar. Do coraçãozinho ninguém olhou.', requires: 'prenatal' },
      { id: 'familia', cat: 'Antecedentes', q: 'Alguém na família nasceu com problema no coração?', a: '(mãe) Um sobrinho do meu marido operou o coração bebezinho, em Porto Alegre. Não sei dizer o que era.' },
      { id: 'coracaozinho', cat: 'Antecedentes', q: 'Na maternidade fizeram o teste do coraçãozinho? O que disseram?', a: '(mãe) Botaram uma luzinha vermelha na mão e no pé dele, com um dia de vida. Disseram que tava normal.' },
    ],
    physical: [
      { id: 'pulsos', label: 'Pulsos e perfusão', finding: 'Pulso braquial direito palpável, fino. Pulsos femorais não palpáveis bilateralmente. Extremidades frias, pele pálida e moteada, TEC 5 s.', key: true },
      { id: 'cardio', label: 'Precórdio e ausculta cardíaca', finding: 'Precórdio hiperdinâmico, com impulsões palpáveis. 2ª bulha hiperfonética em foco pulmonar. Sem sopros.', key: true },
      { id: 'spo2', label: 'Oximetria pré e pós-ductal', finding: 'Mão direita 96% · Pé direito 89% (em capacete de O2 a 60%).', key: true },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Taquidispneico, gemente, tiragem subcostal. Estertores finos bilaterais.' },
      { id: 'abdome', label: 'Abdome', finding: 'Fígado palpável a 4 cm do rebordo costal direito. Coto umbilical limpo, sem hiperemia.' },
      { id: 'neuro', label: 'Neurológico', finding: 'Hipoativo, reativo ao manuseio. Fontanela anterior plana.' },
    ],
    exams: {
      blood_gas: { result: 'pH 7,12 · pCO2 30 mmHg · HCO3 9 mEq/L · BE −18.', relevance: 'key' },
      lactate: { result: 'Lactato 7,8 mmol/L.', relevance: 'useful' },
      chest_xray: { result: 'Cardiomegalia discreta, com aumento importante da trama vascular pulmonar.', relevance: 'key', note: 'O padrão de congestão dificulta a distinção com doença pulmonar neonatal.' },
      capillary_glucose: { result: '58 mg/dL.', relevance: 'useful' },
      cbc: { result: 'Hb 15,8 g/dL · Leucócitos 11.200/mm³, sem desvio · Plaquetas 246.000/mm³.', relevance: 'useful' },
      crp: { result: '4 mg/L.', relevance: 'useful' },
      blood_culture: { result: 'Já colhida no hospital de origem, antes do antibiótico. Em andamento.', relevance: 'neutral' },
      ecg: { result: 'Taquicardia sinusal.', relevance: 'neutral' },
      electrolytes: { result: 'Na 136 mEq/L · K 4,8 mEq/L · Cl 104 mEq/L.', relevance: 'neutral' },
      csf: { result: 'Punção não realizada: contraindicada no momento pela instabilidade hemodinâmica.', relevance: 'unnecessary', harmful: true },
      head_ct: { result: 'Transporte para tomografia em paciente instável — exame adiado pela equipe.', relevance: 'unnecessary', harmful: true },
      abdominal_us: { result: 'Hepatomegalia. Sem outras alterações.', relevance: 'unnecessary' },
    },
    diagnosis: {
      correct: 'cc_sistemico',
      options: [
        { id: 'cc_sistemico', label: 'Cardiopatia congênita crítica com fluxo sistêmico dependente do canal arterial (coarctação crítica/interrupção do arco aórtico ou hipoplasia do coração esquerdo)', kind: 'correct' },
        { id: 'sepse', label: 'Sepse neonatal tardia com choque séptico refratário a fluidos, disfunção miocárdica séptica e acidose metabólica grave, ainda sem foco definido', kind: 'plausible' },
        { id: 'eim', label: 'Erro inato do metabolismo descompensado após o início da alimentação (acidemia orgânica ou distúrbio do ciclo da ureia), com acidose e choque', kind: 'plausible' },
        { id: 'hac', label: 'Hiperplasia adrenal congênita por deficiência de 21-hidroxilase, em crise adrenal perdedora de sal com desidratação e choque hipovolêmico', kind: 'clearly-wrong' },
        { id: 'pneumonia', label: 'Pneumonia neonatal tardia com insuficiência respiratória aguda e acidose metabólica, evoluindo para choque séptico secundário', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'pge1',
      options: [
        { id: 'pge1', label: 'Prostaglandina E1 EV contínua já, sem aguardar o ecocardiograma (0,01 mcg/kg/min, aumentando até 0,05 conforme a resposta), por acesso venoso profundo; evitar oxigênio suplementar (alvo de SpO2 85–95%); suporte ventilatório, vigiando apneia e hipotensão; ecocardiograma e contato com centro de cardiologia neonatal para transferência.', kind: 'correct' },
        // TODO(medical review): `o2_volume` and `furosemida` are tagged clearly wrong (P1-10): more volume after two expansions
        // that made him worse, with a 4 cm liver and crackles, and a diuretic with fluid restriction at BP 48/26 mmHg. The
        // referral frames the case as sepsis, so confirm neither should count as plausible.
        { id: 'o2_volume', label: 'Aumentar o oxigênio para 100% no capacete, para corrigir a saturação pós-ductal; repetir expansões de SF 0,9% 20 mL/kg até normalizar a perfusão e a diurese; manter ampicilina e gentamicina, monitorizar pressão arterial e lactato, e pedir o ecocardiograma quando disponível.', kind: 'clearly-wrong', harmful: true },
        { id: 'aguardar_eco', label: 'Manter o suporte atual (capacete de O2, antibióticos e acesso periférico), monitorizar pressão, diurese e lactato, e só iniciar a prostaglandina E1 depois que o ecocardiograma, disponível amanhã cedo, confirmar a lesão dependente do canal; contato com o centro de cardiologia neonatal após o laudo, para discutir a transferência.', kind: 'plausible', harmful: true },
        { id: 'escalonar_atb', label: 'Ampliar o esquema antibiótico (cefalosporina de 3ª geração associada a vancomicina) e manter a hipótese de sepse neonatal tardia; colher nova hemocultura, urocultura e PCR seriada, e monitorizar pressão arterial, diurese, glicemia e lactato na UTI, com reavaliação clínica frequente.', kind: 'plausible' },
        { id: 'furosemida', label: 'Tratar como insuficiência cardíaca congestiva, pela hepatomegalia e pela congestão na radiografia: furosemida EV e restrição hídrica, com balanço hídrico rigoroso e controle de diurese, peso e eletrólitos; manter os antibióticos e reavaliar perfusão, lactato e gasometria em 6 h.', kind: 'clearly-wrong' },
      ],
    },
    // TODO(medical review): the SBP manual names sepsis as the main differential but does not say what to do with
    // antibiotics already started, so the correct option leaves them out. Confirm whether to state "keep antibiotics
    // until sepsis is excluded" and under which reference. The pre/post-ductal saturation values are illustrative.
    // The distractors 'o2_volume' and 'furosemida' keep the antibiotics on purpose; that is not a hint about the
    // correct option. 'escalonar_atb' and 'furosemida' are not flagged harmful, yet both leave out PGE1 in a case
    // whose time-critical lesson is to start it at once: consider harmful: true (P1-03).
    teaching: 'Recém-nascido que nasce bem e, com o fechamento do canal arterial, evolui com taquipneia progressiva, cansaço às mamadas, palidez, pulsos reduzidos e acidose metabólica tem cardiopatia com fluxo sistêmico dependente do canal até prova em contrário. O principal diagnóstico diferencial é a sepse neonatal, de quadro muito parecido; aqui faltam sinais de infecção e os pulsos femorais ausentes, o precórdio hiperdinâmico e a cardiomegalia com congestão apontam para o coração. Um teste do coraçãozinho negativo não exclui cardiopatia congênita. A prostaglandina E1 é iniciada imediatamente, sem esperar o ecocardiograma: 0,01 mcg/kg/min em infusão contínua, até 0,05 mcg/kg/min conforme a resposta, de preferência por acesso profundo, porque a interrupção da infusão fecha o canal em minutos. Apneia e hipotensão são os efeitos colaterais mais frequentes, sobretudo acima de 0,03 mcg/kg/min. Neste grupo o oxigênio deve ser evitado: a vasodilatação pulmonar aumenta ainda mais o fluxo pulmonar e piora o débito sistêmico. A ventilação mecânica costuma ajudar no baixo débito. Estabilizado, o RN segue para um centro de cardiologia neonatal.',
    references: [
      'Sociedade Brasileira de Pediatria. Departamentos Científicos de Cardiologia e Neonatologia. Sistematização do atendimento ao recém-nascido com suspeita ou diagnóstico de cardiopatia congênita. Manual de Orientação nº 4, 11 de agosto de 2022.',
    ],
  },

  {
    id: 'picu-organophosphate-carbamate-poisoning',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    timeCritical: { minutes: 25, reason: 'Na síndrome colinérgica, a atropina deve ser administrada rapidamente após o diagnóstico clínico: a broncorreia e o broncoespasmo levam à insuficiência respiratória.' },
    patient: {
      name: 'Kauã Oliveira', age: '2 anos e 6 meses', sex: 'M',
      look: { skin: '#8d5a3b', hair: '#1d1410', shirt: '#cdd5df', build: 'child', inBed: true },
      companion: { name: 'Dona Lurdes (avó)', look: { skin: '#8d5a3b', hair: '#cfcfcf', shirt: '#7a9e4f', build: 'elder' } },
    },
    triage: {
      complaint: 'Admissão: vômitos, “babando muito”, sonolento e com falta de ar.',
      priority: 'red',
      vitals: { FC: '58 bpm', FR: '44 irpm', PA: '72/40 mmHg', Tax: '35,8 °C', SpO2: '86% (máscara de O2)', Glasgow: '10', Peso: '13 kg' },
      note: 'Roupa molhada de suor e vômito. Um acesso periférico.',
    },
    previousNote: {
      title: 'Passagem de caso — UPA (Dra. Yasmin)',
      text: 'Pré-escolar previamente hígido, trazido pela avó após ser encontrado no quintal “com uma coisa preta na boca”. Vomitou várias vezes, muita secreção, “tremores” — pensei em crise convulsiva ou broncoaspiração. Fiz O2 e aspirei a boca. Não fiz lavagem nem medicação. Regulação liberou a vaga rápido.',
    },
    opening: '(avó) Doutor(a), ele tava brincando no quintal enquanto eu estendia roupa. Quando olhei, tava vomitando e todo mole. Isso foi rápido demais!',
    questions: [
      { id: 'achado', cat: 'HDA', q: 'O que a senhora viu na boca ou na mão dele?', a: '(avó) Uns grãozinhos pretos, parecendo chumbo de caça. Tinha no chão também, perto do muro.' },
      { id: 'produto', cat: 'HDA', q: 'A senhora sabe o que eram esses grãozinhos? Tem veneno em casa?', a: '(avó, hesita) É… é veneno de rato. Eu botei ontem atrás do tanque, que tá dando muito rato.', key: true },
      { id: 'embalagem', cat: 'HDA', q: 'Qual veneno? Trouxe a embalagem?', a: '(avó, tira um saquinho plástico do bolso) É o chumbinho, comprei na feira. Não tem rótulo, não tem nome, nada. O moço disse que era “o forte”.', requires: 'produto', key: true },
      { id: 'tempo', cat: 'HDA', q: 'Há quanto tempo foi isso? Sabe quanto ele engoliu?', a: '(avó) Faz umas duas horas, por aí. Quanto eu não sei, tinha uns grãos espalhados.' },
      { id: 'sintomas', cat: 'Sinais de alarme', q: 'O que apareceu primeiro? Teve diarreia, urinou na roupa?', a: '(avó) Primeiro vomitou e começou a babar e chorar muita lágrima. Fez cocô mole e xixi na roupa. Depois ficou tremendo os musculinhos e amoleceu.', key: true },
      { id: 'outros', cat: 'Epidemiologia', q: 'Tem outra criança em casa que possa ter mexido no veneno?', a: '(avó) A irmã de cinco anos tava na escola. Mas ainda tem grão espalhado lá no quintal, meu Deus…' },
      { id: 'antecedentes', cat: 'Antecedentes', q: 'Ele tem alguma doença, convulsão, usa remédio?', a: '(avó) Nada. Nunca teve convulsão.' },
      { id: 'remedios', cat: 'Medicações', q: 'Deram alguma coisa pra ele em casa? Leite, remédio, provocaram vômito?', a: '(avó) A vizinha mandou dar leite, ele tomou dois goles e vomitou. Mais nada.' },
    ],
    physical: [
      { id: 'pupilas', label: 'Pupilas', finding: 'Miose puntiforme bilateral, pouco reativa.', key: true },
      { id: 'secrecoes', label: 'Secreções e aparelho respiratório', finding: 'Sialorreia e lacrimejamento intensos, sudorese profusa. Broncorreia: roncos, sibilos e estertores difusos. Respiração superficial.', key: true },
      { id: 'neuromuscular', label: 'Neuromuscular', finding: 'Fasciculações em face e membros. Hipotonia e fraqueza generalizadas. Sonolento, desperta com estímulo doloroso (Glasgow 10).', key: true },
      { id: 'cardio', label: 'Cardiovascular', finding: 'Bradicárdico (FC 58 bpm), pulsos finos, TEC 4 s.' },
      { id: 'odor', label: 'Boca, pele e roupas', finding: 'Resíduos de grânulos escuros em mucosa oral. Roupas úmidas de vômito e suor.' },
      { id: 'abdome', label: 'Abdome', finding: 'Ruídos hidroaéreos muito aumentados. Fralda com fezes líquidas e urina.' },
    ],
    exams: {
      blood_gas: { result: 'pH 7,18 · pCO2 58 mmHg · pO2 52 mmHg · HCO3 20 mEq/L.', relevance: 'useful' },
      capillary_glucose: { result: '142 mg/dL.', relevance: 'useful' },
      ecg: { result: 'Bradicardia sinusal, 56 bpm.', relevance: 'useful' },
      electrolytes: { result: 'Na 137 mEq/L · K 3,4 mEq/L · Cl 100 mEq/L.', relevance: 'useful' },
      chest_xray: { result: 'Infiltrado peri-hilar bilateral.', relevance: 'neutral' },
      cbc: { result: 'Hb 11,8 g/dL · Leucócitos 15.200/mm³ · Plaquetas 298.000/mm³.', relevance: 'neutral' },
      liver_enzymes: { result: 'TGO 34 U/L · TGP 28 U/L.', relevance: 'neutral' },
      head_ct: { result: 'Transporte para tomografia em paciente instável — exame adiado pela equipe.', relevance: 'unnecessary', harmful: true },
      csf: { result: 'Punção não realizada: paciente instável e sem indicação.', relevance: 'unnecessary', harmful: true },
      abdominal_xray: { result: 'Distribuição gasosa normal. Sem corpo estranho radiopaco.', relevance: 'unnecessary' },
    },
    diagnosis: {
      correct: 'colinergica',
      options: [
        { id: 'colinergica', label: 'Síndrome colinérgica aguda grave por inibidor de colinesterase (organofosforado ou carbamato — “chumbinho”)', kind: 'correct' },
        { id: 'opioide', label: 'Intoxicação por opioide com depressão respiratória e miose (ingestão acidental de medicamento)', kind: 'plausible' },
        { id: 'convulsao', label: 'Estado de mal epiléptico convulsivo com rebaixamento pós-ictal e broncoaspiração de vômito', kind: 'plausible' },
        { id: 'cumarinico', label: 'Intoxicação por raticida anticoagulante (cumarínico ou superwarfarínico) com coagulopatia', kind: 'clearly-wrong' },
        // TODO(medical review): tagged clearly wrong (P1-10) because aspiration does not explain the miosis, fasciculations,
        // bradycardia and diarrhea 2 h after the ingestion; the UPA thought of it and the X-ray shows infiltrates, so confirm.
        { id: 'aspiracao', label: 'Pneumonia aspirativa com sepse e insuficiência respiratória após vômitos repetidos', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'atropina',
      options: [
        { id: 'atropina', label: 'Proteger a via aérea e ventilar, aspirar secreções; dois acessos venosos (um exclusivo para atropina); atropina EV 0,01–0,06 mg/kg/dose já, repetida a cada 5–15 min até a atropinização (ausculta limpa, FC e PA adequadas), seguida de infusão contínua; reposição de fluidos; sem oximas e sem lavagem gástrica de rotina; ligar para o CIATox (0800 722 6001) e notificar no Sinan.', kind: 'correct' },
        { id: 'aguardar_colinesterase', label: 'Proteger a via aérea e aspirar secreções; colher colinesterase plasmática e eritrocitária e aguardar o resultado para confirmar a intoxicação antes de iniciar a atropina; enquanto isso, oxigênio, dois acessos venosos, reposição de fluidos e monitorização contínua; ligar para o CIATox (0800 722 6001) e notificar no Sinan.', kind: 'plausible', harmful: true },
        { id: 'lavagem', label: 'Lavagem gástrica com SF 0,9% e carvão ativado de imediato, antes de qualquer outra medida, com a criança sonolenta e sem via aérea protegida, para reduzir a absorção dos grânulos; depois, atropina EV se a bradicardia persistir; ligar para o CIATox e notificar no Sinan.', kind: 'clearly-wrong', harmful: true },
        { id: 'vomito', label: 'Induzir o vômito por estímulo da orofaringe e dar catártico (sorbitol ou sulfato de magnésio) para eliminar o veneno ainda no trato digestivo; oxigênio por máscara e soro de manutenção; atropina só se surgirem sinais de gravidade; ligar para o CIATox e notificar no Sinan.', kind: 'clearly-wrong', harmful: true },
        { id: 'oxima', label: 'Pralidoxima EV como antídoto principal, em bolus seguido de infusão contínua, para reativar a colinesterase antes do envelhecimento da enzima; atropina reservada para se a bradicardia piorar; proteger a via aérea e aspirar secreções; dois acessos venosos e reposição de fluidos; ligar para o CIATox (0800 722 6001) e notificar no Sinan.', kind: 'plausible', harmful: true },
      ],
    },
    // TODO(medical review): the guideline covers organophosphates and carbamates; it does not mention "chumbinho" or its
    // composition. The case assumes a clandestine cholinesterase-inhibitor rodenticide from the toxidrome alone.
    // The atropinization endpoints (clear chest, HR > 80 bpm, SBP > 80 mmHg) come from the guideline's Figure 2,
    // which gives adult bolus doses; confirm the pediatric targets. Text read: the CONITEC summary of chapter 2.
    teaching: 'Miose, bradicardia, sialorreia, lacrimejamento, broncorreia, vômitos e diarreia (efeitos muscarínicos) somados a fasciculações e fraqueza (nicotínicos) e rebaixamento do nível de consciência formam a síndrome colinérgica: o diagnóstico é clínico e a história de raticida clandestino fecha o quadro. Glasgow ≤ 13, alteração respiratória, fasciculações, FC abaixo de 60 bpm e hipotensão definem intoxicação moderada ou grave, com indicação de terapia intensiva. A atropina é dada rapidamente após o diagnóstico clínico, em doses repetidas até a atropinização: na criança, 0,01–0,06 mg/kg/dose a cada 5–15 minutos, seguida de infusão contínua. O alvo é a ausculta limpa, com frequência cardíaca e pressão adequadas; taquicardia isolada não é motivo para suspender. A dosagem de colinesterase ajuda no diagnóstico e no seguimento, mas não deve atrasar o tratamento. A diretriz brasileira não recomenda indução de vômito, catárticos, oximas, nem lavagem gástrica ou carvão ativado de rotina; se considerados, só com via aérea protegida. Ligue para o CIATox e notifique todo caso no Sinan. Entre 24 e 96 horas depois pode surgir a síndrome intermediária, com fraqueza da musculatura respiratória.',
    references: [
      'Brasil. Ministério da Saúde. Diretrizes Brasileiras para Diagnóstico e Tratamento de Intoxicações por Agrotóxicos. Capítulo 2: Inibidores de colinesterase. Portaria nº 79, de 14 de dezembro de 2018.',
    ],
  },

  {
    id: 'picu-severe-asthma',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    patient: {
      name: 'Larissa Gomes', age: '9 anos', sex: 'F',
      look: { skin: '#c98e66', hair: '#2b1b12', shirt: '#cdd5df', build: 'child', inBed: true },
      companion: { name: 'Simone (mãe)', look: { skin: '#c98e66', hair: '#2b1b12', shirt: '#d9536f', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: crise de asma sem melhora após 3 horas de tratamento na UPA.',
      priority: 'red',
      vitals: { FC: '148 bpm', FR: '44 irpm', PA: '104/62 mmHg', Tax: '37,1 °C', SpO2: '88% (máscara de O2)', Peso: '30 kg' },
      note: 'Sentada, inclinada para a frente, fala palavras soltas. Sonolenta.',
    },
    previousNote: {
      title: 'Passagem de caso — UPA (Dr. Vinícius)',
      text: 'Escolar asmática, crise há 2 dias. Na UPA: salbutamol com ipratrópio, 3 ciclos na primeira hora, e prednisolona VO (vomitou em seguida). Sem melhora. Estava muito agitada, arrancando a máscara: “fiz diazepam EV para acalmar e conseguir nebulizar”. Depois disso ficou mais quieta. Não colhi gasometria.',
    },
    opening: '(mãe) Ela tava agitada, pedindo ar, e agora tá assim, quietinha… Isso é bom, né, doutor(a)? Ela tá descansando?',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Como começou essa crise?', a: '(mãe) Pegou um resfriado da irmã, anteontem. Ontem começou o chiado e hoje de manhã não conseguia nem falar direito.' },
      { id: 'resgate', cat: 'Medicações', q: 'O que ela usou em casa para a crise?', a: '(mãe) A bombinha azul.' },
      { id: 'resgate_quanto', cat: 'Medicações', q: 'Quantos jatos, de quanto em quanto tempo? Usou o espaçador?', a: '(mãe) Perdi a conta… de hora em hora desde ontem, direto na boca, que o espaçador quebrou. Acabou um frasco inteiro essa semana.', requires: 'resgate', key: true },
      { id: 'controle', cat: 'Medicações', q: 'Ela usa algum remédio todos os dias para a asma?', a: '(mãe) Tinha a bombinha laranja, mas acabou faz uns dois meses. Como ela tava bem, eu não fui pegar outra no posto.', key: true },
      { id: 'uti', cat: 'Antecedentes', q: 'Ela já foi internada por asma? Já precisou de UTI ou de aparelho para respirar?', a: '(mãe) Internou três vezes. Ano passado ficou na UTI, entubada, quatro dias.', key: true },
      { id: 'infeccao', cat: 'HDA', q: 'Teve febre? Catarro amarelado ou esverdeado?', a: '(mãe) Febre não teve. Só coriza clarinha e essa tosse seca.', key: true },
      { id: 'alergia', cat: 'HDA', q: 'Comeu algo diferente, tomou remédio novo ou foi picada por inseto antes de piorar? Empolou?', a: '(mãe) Não, nada. Não empolou nem inchou.' },
      { id: 'engasgo', cat: 'HDA', q: 'Engasgou com alguma coisa?', a: '(mãe) Não.' },
      { id: 'gatilhos', cat: 'Hábitos', q: 'Alguém fuma em casa? Tem mofo, bicho de pelúcia, animal?', a: '(mãe) O pai fuma, mas é na área. A casa tem umidade no quarto dela.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Tiragem intercostal, subcostal e de fúrcula. Murmúrio vesicular muito reduzido bilateralmente, quase sem sibilos (“tórax silencioso”). Expansibilidade simétrica, sem enfisema subcutâneo.', key: true },
      { id: 'neuro', label: 'Nível de consciência', finding: 'Sonolenta, confusa, abre os olhos ao chamado e volta a fechar. Não completa frases.', key: true },
      { id: 'cardio', label: 'Cardiovascular', finding: 'Taquicárdica, pulsos cheios, TEC 2 s.' },
      { id: 'pele', label: 'Pele e mucosas', finding: 'Sudoreica. Sem urticária, sem angioedema.' },
      { id: 'orofaringe', label: 'Orofaringe', finding: 'Sem edema de úvula, sem estridor.' },
    ],
    exams: {
      blood_gas: { result: 'Gasometria arterial: pH 7,29 · pO2 58 mmHg · pCO2 48 mmHg · HCO3 22 mEq/L.', relevance: 'key', note: 'Na crise de asma a pCO2 costuma estar baixa. pCO2 normal ou alta com pO2 abaixo de 60 mmHg indica insuficiência respiratória.' },
      chest_xray: { result: 'Hiperinsuflação pulmonar bilateral. Sem pneumotórax, sem consolidação.', relevance: 'useful', note: 'Não é exame de rotina na crise de asma; aqui se justifica pela falta de resposta, para excluir pneumotórax.' },
      electrolytes: { result: 'Na 138 mEq/L · K 3,4 mEq/L · Cl 101 mEq/L.', relevance: 'neutral' },
      capillary_glucose: { result: '168 mg/dL.', relevance: 'neutral' },
      cbc: { result: 'Hb 12,9 g/dL · Leucócitos 13.800/mm³ · Plaquetas 330.000/mm³.', relevance: 'neutral' },
      crp: { result: '6 mg/L.', relevance: 'unnecessary' },
      blood_culture: { result: 'Coletada. Resultado em 24–72 h.', relevance: 'unnecessary', note: 'Sem febre nem sinais de infecção bacteriana, não há indicação de cultura ou antibiótico.' },
      head_ct: { result: 'Transporte para tomografia em paciente instável — exame adiado pela equipe.', relevance: 'unnecessary', harmful: true },
      csf: { result: 'Punção não realizada: sem indicação, paciente em insuficiência respiratória.', relevance: 'unnecessary', harmful: true },
    },
    diagnosis: {
      correct: 'asma_risco_vida',
      acceptable: ['asma_grave'],
      options: [
        { id: 'asma_risco_vida', label: 'Exacerbação de asma com risco de vida (sonolência, tórax silencioso): insuficiência respiratória iminente', kind: 'correct' },
        { id: 'asma_grave', label: 'Exacerbação grave de asma, sem critérios de risco de vida (fala em palavras, sentada inclinada para a frente)', kind: 'acceptable' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana com broncoespasmo e insuficiência respiratória (falha do tratamento da crise)', kind: 'plausible' },
        { id: 'pneumotorax', label: 'Pneumotórax hipertensivo como complicação da crise de asma (murmúrio abolido de um lado, desvio da traqueia)', kind: 'plausible' },
        { id: 'anafilaxia', label: 'Anafilaxia com broncoespasmo grave (reação a alimento, medicamento ou picada de inseto)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      correct: 'intensivo',
      options: [
        { id: 'intensivo', label: 'Oxigênio titulado para SpO2 de 94–98%; salbutamol inalatório repetido com ipratrópio; corticosteroide EV; sulfato de magnésio EV em dose única, infundido em 20 min; nenhum sedativo; reavaliação clínica e gasométrica frequente, com material de via aérea avançada pronto.', kind: 'correct' },
        { id: 'sedar', label: 'Nova dose de benzodiazepínico EV para mantê-la calma e adaptada à máscara; salbutamol inalatório com ipratrópio de 20/20 min, corticosteroide EV e oxigênio titulado para SpO2 de 94–98%; reavaliação clínica e gasométrica frequente, com material de via aérea avançada pronto.', kind: 'plausible', harmful: true },
        { id: 'aminofilina', label: 'Aminofilina EV em dose de ataque seguida de infusão contínua, em vez do sulfato de magnésio, com salbutamol inalatório e corticosteroide EV; oxigênio titulado para SpO2 de 94–98%; nível sérico de teofilina e reavaliação clínica e gasométrica seriada.', kind: 'plausible', harmful: true },
        { id: 'antibiotico', label: 'Antibiótico de amplo espectro EV após hemocultura e PCR, nebulização com salbutamol de 4/4 h e nova dose de prednisolona oral, aguardando a resposta ao corticoide; radiografia de tórax e reavaliação clínica depois das nebulizações.', kind: 'clearly-wrong' },
        { id: 'adrenalina', label: 'Adrenalina IM na face anterolateral da coxa, tratando como anafilaxia, associada a anti-histamínico EV e corticosteroide EV; oxigênio por máscara, salbutamol inalatório se persistir o broncoespasmo e observação prolongada pelo risco de reação bifásica.', kind: 'clearly-wrong' },
      ],
    },
    // TODO(medical review): GINA 2024 gives IV magnesium sulfate as "a single 2 g infusion over 20 minutes" for adults and
    // children who fail initial treatment and have persistent hypoxemia; the mg/kg dose (40–50 mg/kg, max 2 g) appears
    // only in its section on children 5 years and younger, so no mg/kg dose is stated for this 9-year-old.
    // GINA reports fewer admissions with SABA plus ipratropium in the emergency department, and no benefit from adding
    // ipratropium once children are hospitalised; confirm whether to keep it in the PICU conduct.
    // No Brazilian guideline on acute severe asthma in children was confirmed; add one (SBP/SBPT or MS) if available.
    // P1-03: 'antibiotico' (salbutamol every 4 h and oral steroid in a life-threatening exacerbation) is not flagged
    // harmful; consider harmful: true. The acceptable 'asma_grave' label now quotes severe-exacerbation signs that this
    // patient also has, and 'pneumotorax' quotes unilateral signs she lacks; confirm both still read as fair distractors.
    // P1-10 tags 'pneumotorax' plausible: the X-ray note makes it the complication to exclude when the crisis does not respond.
    teaching: 'A criança que “acalmou” no meio de uma crise grave não melhorou: sonolência, confusão e tórax silencioso indicam risco de vida e necessidade de terapia intensiva. Na exacerbação a pCO2 costuma estar abaixo do normal; fadiga e sonolência sugerem que ela está subindo, e pO2 abaixo de 60 mmHg com pCO2 normal ou aumentada (sobretudo acima de 45 mmHg) define insuficiência respiratória. Sedativos devem ser estritamente evitados nas exacerbações, pelo efeito depressor respiratório, e seu uso está associado a mortes evitáveis por asma. O tratamento é simultâneo: oxigênio titulado para SpO2 de 94–98% na criança de 6 a 11 anos, beta-2 agonista de curta ação repetido, ipratrópio (associado ao beta-2 nas exacerbações moderadas a graves) e corticosteroide sistêmico, por via EV quando a criança vomita ou está dispneica demais para engolir. O sulfato de magnésio EV, em dose única infundida em 20 minutos, é considerado em quem não responde ao tratamento inicial e mantém hipoxemia. Aminofilina não deve ser usada, pela baixa eficácia e pelo perfil de segurança. Antibiótico e radiografia não são rotina. Internação prévia em UTI por asma, uso excessivo de broncodilatador de alívio e ausência de corticoide inalatório são fatores de risco para desfecho fatal.',
    references: [
      'Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention, 2024 update.',
    ],
  },
];
