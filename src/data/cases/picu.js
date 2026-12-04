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
      look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#cdd5df', figure: 'm', build: 'child', inBed: true },
      companion: { name: 'Renata (mãe)', look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#8d6cab', figure: 'f', build: 'adult' } },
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
      options: [
        { id: 'choque_meningo', label: 'Choque séptico — provável doença meningocócica (púrpura fulminante)', kind: 'correct' },
        { id: 'hsp', label: 'Púrpura de Henoch-Schönlein (vasculite por IgA com púrpura palpável)', kind: 'clearly-wrong' },
        { id: 'pti', label: 'Púrpura trombocitopênica imune aguda (pós-viral, com plaquetopenia)', kind: 'plausible' },
        { id: 'dengue', label: 'Dengue grave — choque por extravasamento plasmático na fase crítica', kind: 'plausible' },
        { id: 'hipovol', label: 'Choque hipovolêmico por gastroenterite aguda com desidratação grave', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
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
      look: { skin: '#f1cda9', hair: '#3a2416', shirt: '#cdd5df', figure: 'f', build: 'child', inBed: true },
      companion: { name: 'Fernando (pai)', look: { skin: '#e0b48f', hair: '#3a2416', shirt: '#2a9d8f', figure: 'm', build: 'adult' } },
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
      options: [
        { id: 'cad_grave', label: 'Cetoacidose diabética grave — abertura de DM1', kind: 'correct' },
        { id: 'cad_leve', label: 'Cetoacidose diabética leve — abertura de DM1', kind: 'plausible' },
        { id: 'ehh', label: 'Estado hiperglicêmico hiperosmolar — abertura de DM2', kind: 'plausible' },
        { id: 'gea', label: 'Gastroenterite aguda com desidratação moderada', kind: 'clearly-wrong' },
        { id: 'apendicite', label: 'Apendicite aguda com hiperglicemia de estresse', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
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
      look: { skin: '#f3d2b3', hair: '#5a3a22', shirt: '#cdd5df', figure: 'm', build: 'infant', inBed: true },
      companion: { name: 'Larissa (mãe)', look: { skin: '#f3d2b3', hair: '#5a3a22', shirt: '#e76f51', figure: 'f', build: 'adult' } },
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
      options: [
        { id: 'bva_grave', label: 'Bronquiolite viral aguda grave com insuficiência respiratória e apneia', kind: 'correct' },
        { id: 'coqueluche', label: 'Coqueluche grave do lactente jovem com apneia e hipoxemia', kind: 'plausible' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana com insuficiência respiratória aguda', kind: 'plausible' },
        { id: 'cardiopatia', label: 'Cardiopatia congênita com hiperfluxo pulmonar e insuficiência cardíaca', kind: 'clearly-wrong' },
        { id: 'sepse_neo', label: 'Sepse neonatal tardia com apneia e desconforto respiratório', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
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
      look: { skin: '#b07a55', hair: '#1c120c', shirt: '#cdd5df', figure: 'f', build: 'child', inBed: true },
      companion: { name: 'Wellington (pai)', look: { skin: '#a06a48', hair: '#1c120c', shirt: '#e9c46a', figure: 'm', build: 'adult' } },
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
      look: { skin: '#e2b896', hair: '#4a3020', shirt: '#cdd5df', figure: 'm', build: 'infant', inBed: true },
      companion: { name: 'Jaqueline (mãe)', look: { skin: '#e2b896', hair: '#2b1b12', shirt: '#5aa9a3', figure: 'f', build: 'adult' } },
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
      options: [
        { id: 'cc_sistemico', label: 'Cardiopatia congênita crítica com fluxo sistêmico dependente do canal arterial (coarctação crítica/interrupção do arco aórtico ou hipoplasia do coração esquerdo)', kind: 'correct' },
        { id: 'sepse', label: 'Sepse neonatal tardia com choque séptico refratário a fluidos, disfunção miocárdica séptica e acidose metabólica grave, ainda sem foco definido', kind: 'plausible' },
        { id: 'eim', label: 'Erro inato do metabolismo descompensado após o início da alimentação (acidemia orgânica ou distúrbio do ciclo da ureia), com acidose e choque', kind: 'plausible' },
        { id: 'hac', label: 'Hiperplasia adrenal congênita por deficiência de 21-hidroxilase, em crise adrenal perdedora de sal com desidratação e choque hipovolêmico', kind: 'clearly-wrong' },
        { id: 'pneumonia', label: 'Pneumonia neonatal tardia com insuficiência respiratória aguda e acidose metabólica, evoluindo para choque séptico secundário', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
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
      look: { skin: '#8d5a3b', hair: '#1d1410', shirt: '#cdd5df', figure: 'm', build: 'child', inBed: true },
      companion: { name: 'Dona Lurdes (avó)', look: { skin: '#8d5a3b', hair: '#cfcfcf', shirt: '#7a9e4f', figure: 'f', build: 'elder' } },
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
      look: { skin: '#c98e66', hair: '#2b1b12', shirt: '#cdd5df', figure: 'f', build: 'child', inBed: true },
      companion: { name: 'Simone (mãe)', look: { skin: '#c98e66', hair: '#2b1b12', shirt: '#d9536f', figure: 'f', build: 'adult' } },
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
      options: [
        { id: 'asma_risco_vida', label: 'Exacerbação de asma com risco de vida (sonolência, tórax silencioso): insuficiência respiratória iminente', kind: 'correct' },
        { id: 'asma_grave', label: 'Exacerbação grave de asma, sem critérios de risco de vida (fala em palavras, sentada inclinada para a frente)', kind: 'acceptable' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana com broncoespasmo e insuficiência respiratória (falha do tratamento da crise)', kind: 'plausible' },
        { id: 'pneumotorax', label: 'Pneumotórax hipertensivo como complicação da crise de asma (murmúrio abolido de um lado, desvio da traqueia)', kind: 'plausible' },
        { id: 'anafilaxia', label: 'Anafilaxia com broncoespasmo grave (reação a alimento, medicamento ou picada de inseto)', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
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

  {
    id: 'picu-dengue-shock',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    timeCritical: { minutes: 30, reason: 'No choque da dengue (grupo D), a expansão com SF 0,9% 20 mL/kg em até 20 minutos deve começar imediatamente, sem esperar exames; o choque é de instalação rápida e pode levar ao óbito em 12 a 24 horas.' },
    patient: {
      name: 'Gabriel Rocha', age: '8 anos', sex: 'M',
      look: { skin: '#d9a77f', hair: '#3a2416', shirt: '#cdd5df', figure: 'm', build: 'child', inBed: true },
      companion: { name: 'Juliana (mãe)', look: { skin: '#d9a77f', hair: '#5a3a22', shirt: '#e07a5f', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: dengue, dor abdominal, vômitos e sonolência depois que a febre baixou.',
      priority: 'red',
      vitals: { FC: '138 bpm', FR: '32 irpm', PA: '98/84 mmHg', Tax: '36,4 °C', SpO2: '96%', TEC: '4 s', Peso: '26 kg' },
      note: 'Transferência regulada de UPA da região metropolitana. Acesso periférico único, soro de manutenção.',
    },
    previousNote: {
      title: 'Passagem de caso — UPA (Dra. Patrícia)',
      text: 'Escolar previamente hígido, febre alta desde 4 dias atrás, “parou ontem”. Hoje dor abdominal forte, vômitos repetidos, sonolento. Prova do laço positiva. Mantido em soro de manutenção aguardando a vaga. Sem hemograma: “o laboratório daqui só libera amanhã”.',
    },
    opening: '(mãe) A febre passou ontem e eu achei que ele tava melhorando, doutor(a)… hoje ele não para de vomitar e tá com a mão gelada.',
    questions: [
      { id: 'febre', cat: 'HDA', q: 'Quando começou a febre e quando passou?', a: '(mãe) Começou no dia seguinte que a gente voltou de viagem, faz quatro dias. Febre alta, 39, 40. Ontem à tarde parou.', key: true },
      { id: 'alarme', cat: 'Sinais de alarme', q: 'Tem dor na barriga? Vomitou quantas vezes? Sangrou gengiva ou nariz?', a: '(mãe) Desde a madrugada reclama de dor forte na barriga, que não passa. Vomitou umas seis vezes, não para nada no estômago. Sangue não vi.', key: true },
      { id: 'diurese', cat: 'Sinais de alarme', q: 'Quando ele urinou pela última vez?', a: '(mãe) De manhã cedinho, pouquinho e escuro.', key: true },
      { id: 'casa', cat: 'Epidemiologia', q: 'Alguém em casa teve dengue ou febre? Vocês viajaram nas últimas semanas?', a: '(mãe) Aqui em casa ninguém. A gente passou as férias na casa da minha mãe, em Fortaleza. Voltamos faz cinco dias.' },
      { id: 'viagem', cat: 'Epidemiologia', q: 'E lá em Fortaleza, tinha gente com dengue?', a: '(mãe) Tinha! O primo dele teve, a vizinha da minha mãe também… o bairro tava cheio de dengue.', requires: 'casa', key: true },
      { id: 'meds', cat: 'Medicações', q: 'Deu algum remédio para a febre ou para a dor?', a: '(mãe) Dipirona. A vizinha falou pra dar ibuprofeno, mas na UPA disseram que não pode, aí não dei.' },
      { id: 'comorb', cat: 'Antecedentes', q: 'Ele tem alguma doença, alergia ou usa remédio contínuo?', a: '(mãe) Nada, é saudável. Alergia não tem.' },
    ],
    physical: [
      { id: 'perfusao', label: 'Perfusão e pulsos', finding: 'Extremidades frias, pulsos periféricos finos. TEC 4 s.', key: true },
      { id: 'pa', label: 'Pressão arterial', finding: 'PA 98/84 mmHg em duas medidas: pressão de pulso de 14 mmHg, convergente.', key: true },
      { id: 'abdome', label: 'Abdome', finding: 'Doloroso à palpação difusa, sem defesa. Fígado palpável a 3 cm do rebordo costal direito.' },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Taquipneico, sem esforço importante. Murmúrio diminuído na base direita.' },
      { id: 'neuro', label: 'Neurológico', finding: 'Sonolento, mas desperta e responde ao chamado. Sem rigidez de nuca.' },
      { id: 'pele', label: 'Pele e mucosas', finding: 'Mucosas secas. Sem petéquias espontâneas nem púrpura.' },
    ],
    exams: {
      cbc: { result: 'Ht 48% · Hb 16,0 g/dL · Leucócitos 2.900/mm³ · Plaquetas 42.000/mm³.', relevance: 'key', note: 'Hemoconcentração com leucopenia e plaquetopenia: extravasamento plasmático da dengue.' },
      rapid_dengue: { result: 'NS1 reagente.', relevance: 'useful', note: 'Confirma a dengue, mas não muda a conduta: a expansão não espera exame.' },
      chest_xray: { result: 'Pequeno derrame pleural à direita. Sem consolidação.', relevance: 'useful' },
      abdominal_us: { result: 'Líquido livre em pequena quantidade na pelve e no espaço hepatorrenal.', relevance: 'useful' },
      liver_enzymes: { result: 'TGO 168 U/L · TGP 112 U/L.', relevance: 'useful' },
      blood_gas: { result: 'Gasometria venosa: pH 7,31 · pCO2 30 mmHg · HCO3 16 mEq/L · BE −8.', relevance: 'neutral' },
      lactate: { result: 'Lactato 3,4 mmol/L.', relevance: 'neutral' },
      head_ct: { result: 'Sem alterações.', relevance: 'unnecessary' },
      csf: { result: 'Punção não realizada: sem sinal de meningite, sem indicação.', relevance: 'unnecessary' },
      urine_culture: { result: 'Coletada. Resultado em 48–72 h.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'dengue_d', label: 'Dengue grave (grupo D): choque por extravasamento plasmático na fase crítica, após a defervescência', kind: 'correct' },
        { id: 'dengue_c', label: 'Dengue com sinais de alarme (grupo C): dor abdominal, vômitos persistentes e hepatomegalia, ainda sem choque', kind: 'plausible' },
        { id: 'septico', label: 'Choque séptico bacteriano, provável meningococcemia, com febre recente e rebaixamento do nível de consciência', kind: 'plausible' },
        { id: 'gea', label: 'Gastroenterite aguda viral com desidratação leve, a ser hidratada por via oral em casa', kind: 'clearly-wrong' },
        { id: 'apendicite', label: 'Apendicite aguda com peritonite localizada, com indicação de avaliação cirúrgica imediata', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'expansao', label: 'SF 0,9% 20 mL/kg em até 20 min, repetido até 3 vezes conforme reavaliação clínica a cada 15–30 min; O2; hematócrito a cada 2 h e monitorização contínua.', kind: 'correct' },
        { id: 'volume_c', label: 'SF 0,9% 10 mL/kg na primeira hora e mais 10 mL/kg na segunda; reavaliar sinais vitais e diurese após a primeira hora e hematócrito depois de 2 h.', kind: 'plausible' },
        { id: 'albumina', label: 'Albumina 1 g/kg EV e dobutamina já na admissão, sem cristaloide, pelo derrame pleural e pela ascite; O2 e reavaliação clínica a cada 15–30 min.', kind: 'plausible' },
        { id: 'diuretico', label: 'Restrição hídrica e furosemida EV pelo derrame pleural e pelo líquido livre; manter soro de manutenção, O2 e reavaliação clínica a cada 2 h.', kind: 'clearly-wrong', harmful: true },
        { id: 'plaquetas', label: 'Transfusão de plaquetas pela plaquetopenia, ibuprofeno para a dor abdominal e dexametasona EV; soro de manutenção e novo hemograma em 6 h.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    // TODO(medical review): 'volume_c' (group C expansion in a child in shock) and 'albumina' (colloid before any
    // crystalloid) delay the group D expansion but are not flagged harmful; the manual does not call them harmful.
    // The vital signs and lab values are illustrative, chosen to match the manual's description of compensated shock.
    teaching: 'A febre que cede entre o 3º e o 7º dia abre a fase crítica da dengue, quando surgem os sinais de alarme e o extravasamento plasmático pode levar ao choque, em geral no 4º ou 5º dia. Taquicardia, extremidades frias, pulso fino, enchimento capilar lento, pressão convergente (diferença de 20 mmHg ou menos) com sistólica ainda normal e oligúria definem choque compensado: é dengue grave, grupo D, mesmo sem hipotensão, que só aparece tarde. A conduta é expansão imediata com SF 0,9% 20 mL/kg em até 20 minutos, em qualquer nível de atenção e sem esperar exames, com reavaliação clínica a cada 15–30 minutos, hematócrito a cada 2 horas e repetição até três vezes; O2 em todo choque. Se o hematócrito sobe apesar da reposição adequada, entra albumina; se cai com choque persistente, investigar sangramento. Derrame pleural e ascite fazem parte do extravasamento e não indicam diurético enquanto há choque; anti-inflamatórios, salicilatos e corticoide não devem ser usados. Na criança o agravamento costuma ser súbito, e a anamnese deve buscar casos na família ou na comunidade e viagem recente a área endêmica nos 14 dias antes dos sintomas.',
    references: [
      'Brasil. Ministério da Saúde. Secretaria de Vigilância em Saúde e Ambiente. Dengue: diagnóstico e manejo clínico: adulto e criança. 6. ed. Brasília: Ministério da Saúde, 2024.',
    ],
  },

  {
    id: 'picu-pertussis-infant',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 2,
    patient: {
      name: 'Helena Souza', age: '6 semanas', sex: 'F',
      look: { skin: '#f1cda9', hair: '#5a3a22', shirt: '#f4d6e0', figure: 'f', build: 'infant', inBed: true },
      companion: { name: 'Bianca (mãe)', look: { skin: '#f1cda9', hair: '#5a3a22', shirt: '#6c9a8b', figure: 'f', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: crises de tosse com cianose e pausas respiratórias.',
      priority: 'red',
      vitals: { FC: '162 bpm', FR: '48 irpm', Tax: '36,9 °C', SpO2: '95% (cateter nasal)', Peso: '4,6 kg' },
      note: 'Na emergência, duas crises de tosse com cianose e apneia, revertidas com estímulo e O2.',
    },
    previousNote: {
      title: 'Passagem de caso — Emergência Pediátrica (Dr. Marcos)',
      text: 'Lactente de 6 semanas, tosse há 12 dias, há 5 dias com acessos de tosse, cianose e vômitos. Afebril. Duas apneias na emergência. Pedimos vaga pela idade e pelas apneias. Sem exames.',
    },
    opening: '(mãe) Ela tosse, tosse, tosse sem parar, doutor(a), fica roxinha e parece que esquece de respirar… depois vomita o leite todo.',
    questions: [
      { id: 'inicio', cat: 'HDA', q: 'Há quanto tempo começou a tosse? Como era no início?', a: '(mãe) Faz uns doze dias. No começo era só o nariz escorrendo e uma tossinha. De uns cinco dias pra cá vieram essas crises.', key: true },
      { id: 'crise', cat: 'HDA', q: 'Como são as crises?', a: '(mãe) Ela tosse um monte de vez seguida, sem conseguir puxar o ar, fica vermelha, depois roxa… no fim faz um barulhinho fino pra puxar o ar. Depois vomita.', key: true },
      { id: 'apneia', cat: 'Sinais de alarme', q: 'Ela já parou de respirar ou ficou molinha?', a: '(mãe) Duas vezes em casa ela ficou paradinha, roxa, e eu tive que sacudir. Fiquei apavorada.', key: true },
      { id: 'febre', cat: 'HDA', q: 'Teve febre?', a: '(mãe) Não, febre nenhuma.' },
      { id: 'casa', cat: 'Epidemiologia', q: 'Alguém em casa está tossindo ou resfriado?', a: '(mãe) Só o pai dela, que tá com uma tosse chata.' },
      { id: 'pai', cat: 'Epidemiologia', q: 'Há quanto tempo o pai está tossindo? Como é essa tosse?', a: '(mãe) Umas três semanas. Ele tosse até ficar sem ar, às vezes até vomita. Achou que era gripe e nem foi ao médico.', requires: 'casa', key: true },
      { id: 'vacinas', cat: 'Antecedentes', q: 'Ela já tomou alguma vacina? E a senhora, tomou vacina na gravidez?', a: '(mãe) Ela só tomou as da maternidade. Eu comecei o pré-natal tarde… a vacina da tosse comprida eu não tomei.', key: true },
      { id: 'nascimento', cat: 'Antecedentes', q: 'Nasceu a termo? Teve algum problema ao nascer?', a: '(mãe) Nasceu de 39 semanas, parto normal, sem problema nenhum. Mama no peito.' },
    ],
    physical: [
      { id: 'paroxismo', label: 'Observação de uma crise', finding: 'Durante o exame, acesso de tosse com várias tossidas seguidas numa só expiração, congestão facial e cianose perioral, seguido de pausa respiratória curta que cede com estímulo e O2. Guincho inspiratório discreto ao final.', key: true },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Entre as crises, sem esforço respiratório. Murmúrio presente bilateralmente, sem sibilos nem estertores.', key: true },
      { id: 'olhos', label: 'Olhos', finding: 'Hemorragia subconjuntival bilateral.' },
      { id: 'geral', label: 'Estado geral', finding: 'Afebril, ativa entre as crises. Mucosas levemente secas.' },
    ],
    exams: {
      cbc: { result: 'Leucócitos 32.000/mm³, com 72% de linfócitos.', relevance: 'key', note: 'Leucocitose com linfocitose reforça a suspeita de coqueluche; a ausência não a exclui.' },
      chest_xray: { result: 'Contorno da silhueta cardíaca borrado por infiltrado peri-hilar. Sem consolidação.', relevance: 'useful' },
      capillary_glucose: { result: '88 mg/dL.', relevance: 'neutral' },
      crp: { result: '4 mg/L.', relevance: 'neutral' },
      blood_culture: { result: 'Coletada. Resultado em 24–72 h.', relevance: 'unnecessary' },
      csf: { result: 'Punção não realizada: sem febre nem sinal de meningite, sem indicação.', relevance: 'unnecessary' },
      urine_culture: { result: 'Coletada. Resultado em 48–72 h.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'coqueluche', label: 'Coqueluche em lactente jovem não vacinado, na fase paroxística, com apneias', kind: 'correct' },
        { id: 'bronquiolite', label: 'Bronquiolite viral aguda com apneias, comum nos primeiros meses de vida', kind: 'plausible' },
        { id: 'pneumonia', label: 'Pneumonia bacteriana aguda com insuficiência respiratória e crises de hipoxemia', kind: 'plausible' },
        { id: 'asma', label: 'Crise de asma com broncoespasmo grave, desencadeada por infecção viral', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'macrolideo', label: 'UTI com monitorização de apneia e SpO2, isolamento e O2; swab de nasofaringe e azitromicina 10 mg/kg/dia por 5 dias; notificar e fazer quimioprofilaxia dos contatos.', kind: 'correct' },
        { id: 'aguarda_pcr', label: 'UTI com monitorização de apneia e SpO2, isolamento e O2; swab de nasofaringe e azitromicina; notificar e fazer quimioprofilaxia dos contatos só se a PCR confirmar.', kind: 'plausible' },
        { id: 'suporte', label: 'UTI com monitorização de apneia e SpO2, O2, aspiração e hidratação, como na bronquiolite viral; sem antibiótico, que não muda a evolução; reavaliar em 24 h.', kind: 'plausible' },
        { id: 'alta', label: 'Amoxicilina oral por 7 dias e alta com orientação de retorno se houver febre ou piora; lavagem nasal com soro e cabeceira elevada para dormir.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    teaching: 'Lactente com menos de 6 meses e tosse há 10 dias ou mais, com paroxismos, cianose, vômitos após a tosse ou apneia, é caso suspeito de coqueluche, e esse quadro basta para confirmá-lo pelo critério clínico. Os menores de 6 meses têm as formas mais graves, com apneia, parada respiratória e convulsões, e precisam de internação, isolamento e vigilância permanente, com O2, aspiração e suporte ventilatório se necessário. O tratamento é com macrolídeo: a azitromicina, 10 mg/kg uma vez ao dia por 5 dias, é a preferida abaixo de 6 meses, e a eritromicina não deve ser usada antes de 1 mês. O swab de nasofaringe para cultura ou PCR deve ser colhido antes ou nos primeiros 3 dias de antibiótico, sem atrasá-lo. A coqueluche é de notificação compulsória, e a quimioprofilaxia, com os mesmos esquemas do tratamento, é indicada aos comunicantes, como os menores de 1 ano e quem trabalha com crianças, sem esperar a PCR; o pai, com tosse paroxística há três semanas e vômitos após a tosse, atende à definição de caso suspeito e deve ser notificado e tratado. Leucocitose com linfocitose reforça a suspeita, e a mãe deveria ter recebido a dTpa na gestação, a partir da 20ª semana, para proteger o bebê antes da primeira dose de penta, aos 2 meses.',
    references: [
      'Brasil. Ministério da Saúde. Secretaria de Vigilância em Saúde e Ambiente. Guia de Vigilância em Saúde: volume 1. 6. ed. Brasília: Ministério da Saúde, 2023. Capítulo Coqueluche.',
    ],
  },

  {
    id: 'picu-severe-tbi',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    patient: {
      name: 'Matheus Oliveira', age: '9 anos', sex: 'M',
      look: { skin: '#e9c3a0', hair: '#7a4a24', shirt: '#cdd5df', figure: 'm', build: 'child', inBed: true },
      companion: { name: 'Cláudio (pai)', look: { skin: '#e9c3a0', hair: '#4a3020', shirt: '#3d5a80', figure: 'm', build: 'adult' } },
    },
    triage: {
      complaint: 'Admissão: TCE grave, intubado, com cateter de PIC.',
      priority: 'red',
      vitals: { FC: '96 bpm', FR: '28 irpm (VM)', PA: '112/64 mmHg', Tax: '37,2 °C', SpO2: '99%', PIC: '25 mmHg', Peso: '30 kg' },
      note: 'Chegou do centro cirúrgico com cateter de PIC. Cabeceira a zero no transporte.',
    },
    previousNote: {
      title: 'Passagem de caso — Emergência e Neurocirurgia (Dra. Aline)',
      text: 'Escolar atropelado de bicicleta há 4 h. Glasgow 6 na chegada, antes da intubação na emergência. TC: pequenas contusões frontais e edema difuso, sem hematoma cirúrgico. Neurocirurgia instalou cateter de PIC: abertura 24 mmHg. “Deixei a ventilação com frequência alta pra baixar o CO2 e proteger o cérebro.” Sem sedação contínua: “fiz midazolam em bolus quando ele brigou com o tubo”.',
    },
    opening: '(pai) Ele tava indo pra escola de bicicleta, doutor(a)… o carro pegou ele no cruzamento. Ele vai acordar?',
    questions: [
      { id: 'mecanismo', cat: 'HDA', q: 'Como foi o acidente? Ele bateu a cabeça?', a: '(pai) O carro pegou de lado, ele voou longe e bateu a cabeça no meio-fio. Quem viu disse que ele apagou na hora.', key: true },
      { id: 'capacete', cat: 'HDA', q: 'Ele estava de capacete?', a: '(pai) Não… o capacete ficou pendurado na garagem. Eu sempre falava pra ele usar.', requires: 'mecanismo' },
      { id: 'consciencia', cat: 'HDA', q: 'Ele chegou a falar ou abrir o olho depois do acidente?', a: '(pai) Não. Desde a rua ele não acordou mais.', key: true },
      { id: 'vomito', cat: 'Sinais de alarme', q: 'Ele vomitou ou teve convulsão depois do acidente?', a: '(pai) Vomitou uma vez lá na rua, me disseram. Convulsão ninguém falou.' },
      { id: 'outras', cat: 'HDA', q: 'Ele se machucou em outro lugar?', a: '(pai) Ralou o braço e a perna. O médico de lá disse que a barriga e o peito estavam bem.' },
      { id: 'antecedentes', cat: 'Antecedentes', q: 'Ele tem alguma doença, alergia ou usa remédio?', a: '(pai) Nada. Alergia também não.' },
    ],
    physical: [
      { id: 'neuro', label: 'Neurológico', finding: 'Sem sedação contínua. Sem abertura ocular, flexão anormal dos membros à dor, sem lateralização.', key: true },
      { id: 'pupilas', label: 'Pupilas', finding: 'Isocóricas, 3 mm, fotorreagentes.', key: true },
      { id: 'cabeca', label: 'Crânio', finding: 'Hematoma subgaleal frontal direito, sem afundamento palpável. Cateter de PIC fixado.' },
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Intubado, expansão simétrica, murmúrio presente bilateralmente.' },
      { id: 'cardio', label: 'Cardiovascular', finding: 'Ritmo regular, pulsos cheios, TEC 2 s.' },
      { id: 'pele', label: 'Pele e membros', finding: 'Escoriações em braço e perna direitos.' },
    ],
    exams: {
      blood_gas: { result: 'Gasometria arterial: pH 7,52 · pCO2 26 mmHg · pO2 168 mmHg · HCO3 21 mEq/L.', relevance: 'key', note: 'pCO2 abaixo de 30 mmHg nas primeiras 48 h: hiperventilação profilática, que as diretrizes não sugerem.' },
      electrolytes: { result: 'Na 139 mEq/L · K 3,6 mEq/L · Cl 104 mEq/L.', relevance: 'useful' },
      cbc: { result: 'Hb 10,4 g/dL · Leucócitos 14.200/mm³ · Plaquetas 210.000/mm³.', relevance: 'useful' },
      capillary_glucose: { result: '112 mg/dL.', relevance: 'useful' },
      lactate: { result: 'Lactato 1,2 mmol/L.', relevance: 'neutral' },
      head_ct: { result: 'Sem mudança em relação à TC de 4 h atrás: contusões frontais e edema difuso, sem lesão cirúrgica.', relevance: 'neutral' },
      csf: { result: 'Punção lombar não realizada pela equipe: sem indicação.', relevance: 'unnecessary' },
      abdominal_us: { result: 'Sem líquido livre, sem lesão de víscera.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'tce_hic', label: 'TCE grave (Glasgow ≤ 8) com hipertensão intracraniana: PIC sustentada acima de 20 mmHg', kind: 'correct' },
        { id: 'tce_sem_hic', label: 'TCE grave sem hipertensão intracraniana, já que a TC inicial não mostra lesão cirúrgica', kind: 'plausible' },
        { id: 'epidural', label: 'Hematoma epidural em expansão, com indicação de drenagem neurocirúrgica imediata', kind: 'plausible' },
        { id: 'hipoglicemia', label: 'Coma hipoglicêmico sem relação com o trauma, a ser tratado com glicose EV', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'basal_hss', label: 'Cabeceira a 30° e cabeça neutra, sedoanalgesia contínua, pCO2 35–40 mmHg, normotermia, SF para euvolemia e salina 3% 2–5 mL/kg em 10–20 min; PPC 40–50 mmHg.', kind: 'correct' },
        { id: 'hiperventilar', label: 'Manter a hiperventilação com pCO2 de 25–30 mmHg nas primeiras 48 h para baixar a PIC, cabeceira a 30°, sedoanalgesia contínua, normotermia e SF para euvolemia.', kind: 'plausible', harmful: true },
        { id: 'dexa', label: 'Dexametasona EV para reduzir o edema cerebral e manitol em bolus, cabeceira a 30°, sedoanalgesia contínua, pCO2 35–40 mmHg e SF para euvolemia.', kind: 'plausible' },
        { id: 'hipotermia', label: 'Hipotermia profilática a 32–33 °C por 48 h e coma barbitúrico desde a admissão, cabeceira a zero e restrição hídrica com soro glicosado a 5%.', kind: 'clearly-wrong' },
      ],
    },
    // TODO(medical review): 'hiperventilar' is flagged harmful; the guideline says prophylactic hyperventilation to
    // PaCO2 < 30 mmHg in the first 48 h "is not suggested" and asks for ischemia monitoring if it is used, without
    // calling it harmful. 'dexa' (corticosteroids "not suggested") and 'hipotermia' (prophylactic hypothermia "not
    // recommended", barbiturates only for refractory ICP, plus fluid restriction with dextrose 5%) carry no flag.
    // Confirm the flags as a set. No Brazilian guideline on pediatric severe TBI was found; add one if available.
    // The vital signs and lab values are illustrative.
    teaching: 'No TCE grave a TC inicial sem lesão cirúrgica não afasta hipertensão intracraniana; a PIC acima de 20 mmHg pede tratamento. O cuidado de base vem antes de tudo e vale com ou sem hipertensão: cabeceira a 30° com a cabeça neutra, sedação e analgesia contínuas, oxigenação adequada, ventilação para pCO2 de 35–40 mmHg, normotermia e euvolemia com soro fisiológico, mantendo a pressão de perfusão cerebral em pelo menos 40 mmHg (alvo de 40–50 mmHg). Para a PIC elevada, a salina hipertônica a 3% em bolus de 2–5 mL/kg em 10–20 minutos é a terapia hiperosmolar recomendada; o manitol é usado, mas sem estudos pediátricos que o sustentem. Hiperventilação profilática com pCO2 abaixo de 30 mmHg nas primeiras 48 horas não é sugerida, e bolus de midazolam ou fentanil durante crises de PIC devem ser evitados pelo risco de hipoperfusão cerebral. Corticosteroide não é sugerido para reduzir a PIC nem melhorar o desfecho, hipotermia profilática não é recomendada, e barbitúricos em dose alta ficam para a hipertensão intracraniana refratária em paciente estável.',
    references: [
      'Kochanek PM, Tasker RC, Carney N, et al. Guidelines for the Management of Pediatric Severe Traumatic Brain Injury, Third Edition: Update of the Brain Trauma Foundation Guidelines, Executive Summary. Pediatr Crit Care Med. 2019;20(3):280–289.',
      'Kochanek PM, Tasker RC, Bell MJ, et al. Management of Pediatric Severe Traumatic Brain Injury: 2019 Consensus and Guidelines-Based Algorithm for First and Second Tier Therapies. Pediatr Crit Care Med. 2019;20(3):269–279.',
    ],
  },

  {
    id: 'picu-acute-chest-syndrome',
    specialty: 'picu',
    type: 'new',
    settings: ['picu'],
    difficulty: 3,
    patient: {
      name: 'Yasmin Ferreira', age: '7 anos', sex: 'F',
      look: { skin: '#7a4a30', hair: '#1f140d', shirt: '#cdd5df', figure: 'f', build: 'child', inBed: true },
      companion: { name: 'Rosângela (avó)', look: { skin: '#7a4a30', hair: '#9a9a9a', shirt: '#b5838d', figure: 'f', build: 'elder' } },
    },
    triage: {
      complaint: 'Transferência da enfermaria: doença falciforme com febre, dor no peito e queda da saturação.',
      priority: 'red',
      vitals: { FC: '128 bpm', FR: '38 irpm', PA: '102/60 mmHg', Tax: '38,6 °C', SpO2: '91% (ar ambiente)', Peso: '22 kg' },
      note: 'Internada há 2 dias na enfermaria por crise de dor nas pernas.',
    },
    previousNote: {
      title: 'Passagem de caso — Enfermaria de Pediatria (Dr. Felipe)',
      text: 'Escolar com anemia falciforme (HbSS), internada há 2 dias por crise vaso-oclusiva em membros inferiores, em dipirona e morfina. Hoje: febre, dor torácica à direita, taquipneia, SpO2 caindo de 97% para 91% em ar ambiente. Hb basal na caderneta: 8,2 g/dL. Soro venoso correndo a 2 vezes a manutenção “pra ajudar na dor”.',
    },
    opening: '(avó) Ela tava melhorando da dor nas pernas, doutor(a)… aí hoje começou essa febre e ela diz que dói pra respirar.',
    questions: [
      { id: 'dor_peito', cat: 'HDA', q: 'Onde dói? Piora para respirar?', a: '(Yasmin) Aqui do lado… dói quando eu puxo o ar.', key: true },
      { id: 'tosse', cat: 'HDA', q: 'Está com tosse ou falta de ar?', a: '(avó) Começou uma tossinha hoje cedo. E tá respirando rápido.', key: true },
      { id: 'internacao', cat: 'HDA', q: 'Como foram esses dois dias na enfermaria?', a: '(avó) Com a dor ela ficou quietinha na cama o tempo todo, nem levantava pra ir ao banheiro.' },
      { id: 'espirometria', cat: 'HDA', q: 'Ela fez exercício de respiração, com aquele aparelhinho de soprar?', a: '(avó) Ninguém falou disso pra gente. Ela só ficou deitada.', requires: 'internacao', key: true },
      { id: 'historia', cat: 'Antecedentes', q: 'Ela já teve problema no pulmão antes? Já precisou de transfusão?', a: '(avó) Teve uma pneumonia com 4 anos, ficou internada. Transfusão já tomou duas vezes.' },
      { id: 'meds', cat: 'Medicações', q: 'Ela toma algum remédio todo dia? As vacinas estão em dia?', a: '(avó) Toma ácido fólico e a hidroxiureia. As vacinas estão todas em dia, até as especiais.' },
    ],
    physical: [
      { id: 'resp', label: 'Aparelho respiratório', finding: 'Taquipneica, tiragem subcostal leve. Estertores crepitantes e murmúrio diminuído no terço médio do hemitórax direito.', key: true },
      { id: 'spo2', label: 'Oximetria com O2', finding: 'SpO2 91% em ar ambiente; 96% com O2 por cateter nasal.', key: true },
      { id: 'pele', label: 'Pele e mucosas', finding: 'Palidez cutaneomucosa, icterícia leve nas escleras.' },
      { id: 'abdome', label: 'Abdome', finding: 'Baço não palpável. Fígado a 2 cm do rebordo costal direito.' },
      { id: 'mmii', label: 'Membros inferiores', finding: 'Dor leve à palpação das tíbias, sem edema nem calor local.' },
    ],
    exams: {
      chest_xray: { result: 'Infiltrado novo no lobo médio direito, sem derrame pleural.', relevance: 'key' },
      cbc: { result: 'Hb 6,6 g/dL · Reticulócitos 9% · Leucócitos 19.400/mm³ · Plaquetas 310.000/mm³.', relevance: 'key', note: 'Hb 1,6 g/dL abaixo da basal, com reticulócitos altos.' },
      blood_gas: { result: 'Gasometria arterial em ar ambiente: pH 7,41 · pO2 62 mmHg · pCO2 36 mmHg · HCO3 23 mEq/L.', relevance: 'useful' },
      blood_culture: { result: 'Coletada antes do antibiótico. Resultado em 24–72 h.', relevance: 'useful' },
      crp: { result: '48 mg/L.', relevance: 'neutral' },
      head_ct: { result: 'Sem alterações.', relevance: 'unnecessary' },
      csf: { result: 'Punção não realizada: sem sinal de meningite, sem indicação.', relevance: 'unnecessary' },
      abdominal_us: { result: 'Baço pequeno, sem sinais de sequestro.', relevance: 'unnecessary' },
    },
    diagnosis: {
      options: [
        { id: 'sta', label: 'Síndrome torácica aguda: infiltrado pulmonar novo com febre, dor torácica e hipoxemia na doença falciforme', kind: 'correct' },
        { id: 'pac', label: 'Pneumonia comunitária comum, a tratar como em criança sem doença falciforme, com amoxicilina oral', kind: 'plausible' },
        { id: 'cvo_toracica', label: 'Crise vaso-oclusiva com dor costal, sem acometimento pulmonar, com hipoventilação pela dor', kind: 'plausible' },
        { id: 'aplasia', label: 'Crise aplástica por parvovírus B19, com queda da hemoglobina e reticulócitos baixos', kind: 'clearly-wrong' },
      ],
    },
    conduct: {
      options: [
        { id: 'sta_ttt', label: 'O2 para SpO2 ≥ 93%; cefalosporina de 3ª geração EV + macrolídeo; transfusão simples de hemácias; analgesia eficaz; espirometria de incentivo; evitar hiper-hidratação.', kind: 'correct' },
        { id: 'exsanguineo', label: 'O2 para SpO2 ≥ 93%; exsanguineotransfusão de urgência por aférese; cefalosporina de 3ª geração EV; analgesia eficaz; repouso no leito até a febre ceder.', kind: 'plausible' },
        { id: 'dexa_hiper', label: 'O2 para SpO2 ≥ 93%; dexametasona EV; manter soro a 2 vezes a manutenção para reduzir a falcização; cefalosporina de 3ª geração EV; analgesia com opioide.', kind: 'plausible', harmful: true },
        { id: 'alta', label: 'Amoxicilina oral por 7 dias e alta para casa com dipirona e ácido fólico, com retorno ao ambulatório de hematologia em 48 h.', kind: 'clearly-wrong', harmful: true },
      ],
    },
    // TODO(medical review): the sources differ on two numbers. SpO2 target: PCDT 2024 (7.4.4) says 93% or more, or within
    // 3% of baseline; Hemocentro-DF and NHLBI say above 95%. The options follow the PCDT. Transfusion trigger: PCDT says
    // an Hb fall of 1.5 g/dL or more; Hemocentro-DF and NHLBI say more than 1 g/dL (this patient meets both). The volume
    // (10 mL/kg, up to 300 mL in a child) is in the teaching only, from Hemocentro-DF and NHLBI. 'dexa_hiper' is flagged
    // harmful for the over-hydration (PCDT 7.4.4: avoid excessive hydration and routine IV boluses); confirm.
    // Hemocentro-DF also lists drug thromboprophylaxis, left out of the options. Vitals and labs are illustrative.
    teaching: 'Febre, dor torácica, taquipneia e hipoxemia com infiltrado pulmonar novo em quem tem doença falciforme definem síndrome torácica aguda, uma das principais causas de morte na doença; o que seria pneumonia em outra criança costuma ser STA aqui, e a internação é obrigatória, em UTI se a SpO2 está abaixo de 93%. O tratamento combina cefalosporina de 3ª geração EV e macrolídeo, O2 para manter a SpO2 em 93% ou mais (ou até 3% abaixo da basal; outras diretrizes usam acima de 95%), analgesia eficaz (a dor que limita a respiração piora a hipoxemia) e hidratação sem hiper-hidratar, pelo risco de congestão pulmonar. Queda de hemoglobina de 1,5 g/dL ou mais em relação à basal (1 g/dL em outras fontes), ou necessidade crescente de O2, indica transfusão simples de concentrado de hemácias (na criança, 10 mL/kg); a exsanguineotransfusão fica para SpO2 abaixo de 90% apesar do O2, hematócrito acima de 25% ou progressão apesar da transfusão simples. A espirometria de incentivo, 10 inspirações máximas a cada 2 horas acordado, reduz a STA em crianças internadas por crise vaso-oclusiva e deve ser mantida durante o episódio. O papel do corticoide é incerto, com mais tempo de internação nos estudos observacionais. Reticulócitos altos afastam crise aplástica.',
    references: [
      'Brasil. Ministério da Saúde. Protocolo Clínico e Diretrizes Terapêuticas da Doença Falciforme. Portaria Conjunta SAES/SECTICS nº 16, de 1º de novembro de 2024.',
      'Fundação Hemocentro de Brasília. Condutas em complicações agudas da doença falciforme. 1. ed. Brasília: Secretaria de Estado de Saúde do Distrito Federal, 2021.',
      'National Heart, Lung, and Blood Institute. Evidence-Based Management of Sickle Cell Disease: Expert Panel Report, 2014. Summarized in: Yawn BP, Buchanan GR, Afenyi-Annan AN, et al. JAMA. 2014;312(10):1033–1048.',
    ],
  },
];
