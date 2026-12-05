// Base de Dados Estruturada - Protocolo Reiniciar 40+
window.REINICIAR_DATA = {
  info: {
    title: "Protocolo Reiniciar 40+",
    subtitle: "Protocolo Hormonal para Mulheres que Querem se Sentir Bem de Novo",
    author: "Ed Gaspar",
    pillars: [
      { id: "nutricao", name: "Alimentação Inteligente", desc: "Mais saúde e equilíbrio hormonal sem dietas extremas", icon: "ri-leaf-line", color: "#3e6b5c" },
      { id: "movimento", name: "Movimento Consciente", desc: "Mais energia, massa muscular e preservação metabólica", icon: "ri-run-line", color: "#c96b43" },
      { id: "rotinas", name: "Rotinas Restauradoras", desc: "Mais sono profundo, foco calmo e modulação do estresse", icon: "ri-moon-line", color: "#2d3748" }
    ]
  },

  hormonios: [
    {
      id: 1,
      name: "Estrogênio",
      badge: "O Hormônio do Feminino",
      icon: "ri-women-line",
      color: "#c96b43",
      descricao: "Produzido principalmente pelos ovários, o estrogênio começa a declinar na perimenopausa. Esse declínio está diretamente ligado às ondas de calor, alterações súbitas de humor, ganho de gordura (especialmente abdominal), ressecamento de pele e névoa mental ('brain fog').",
      beneficios: "Quando equilibrado, mantém a densidade óssea, a firmeza da pele com colágeno e o metabolismo operando em ritmo saudável.",
      acao: "Consumir fontes de fitoestrógenos suaves (linhaça dourada, grão-de-bico) e vegetais crucíferos (brócolis, couve) que auxiliam no detox do estrogênio ruim.",
      alerta: "Evite álcool e ultraprocessados que sobrecarregam o fígado e impedem a eliminação natural do estrogênio."
    },
    {
      id: 2,
      name: "Progesterona",
      badge: "O Hormônio do Equilíbrio",
      icon: "ri-mental-health-line",
      color: "#5b7065",
      descricao: "Frequentemente chamada de 'hormônio calmante natural', a progesterona é o freio suave do corpo feminino. Em muitas mulheres, ela começa a cair anos antes do estrogênio, gerando a chamada dominância estrogênica relativa.",
      beneficios: "Proporciona noites de sono reparador, calma emocional, ação diurética natural contra inchaço e sustentação da tranquilidade.",
      acao: "Priorize sono de qualidade, alimentos ricos em magnésio e vitamina B6 (espinafre, abacate, sementes) e controle diário de estresse crônico.",
      alerta: "A queda de progesterona provoca irritabilidade, ansiedade súbita, noites em claro às 3h da manhã e TPM tardia acentuada."
    },
    {
      id: 3,
      name: "Cortisol",
      badge: "O Hormônio do Estresse",
      icon: "ri-flashlight-line",
      color: "#d4af37",
      descricao: "Essencial para acordar e lidar com desafios, o cortisol torna-se um sabotador quando fica cronicamente alto. Após os 40, o corpo feminino perde resiliência ao estresse: noites mal dormidas, café em excesso e excesso de preocupação disparam o cortisol.",
      beneficios: "Em níveis normais, dá foco pela manhã e regula respostas anti-inflamatórias do organismo.",
      acao: "Praticar a respiração 4-7-8 duas vezes ao dia, caminhadas na natureza, exposição solar matinal e corte de telas 1 hora antes de deitar.",
      alerta: "Cortisol cronicamente alto acumula gordura visceral na barriga, queima massa magra, bloqueia a progesterona e rouba a tireoide."
    },
    {
      id: 4,
      name: "Insulina",
      badge: "O Hormônio da Glicose",
      icon: "ri-heart-pulse-line",
      color: "#b85d36",
      descricao: "A insulina coloca a glicose para dentro das células. Com o avanço da idade, sedentarismo e consumo de farinhas/açúcares, os receptores ficam 'surdos' (resistência insulínica), obrigando o pâncreas a produzir doses maciças para o mesmo prato.",
      beneficios: "Estável, mantém saciedade duradoura, clareza mental e energia constante sem sonolência pós-almoço.",
      acao: "Combine sempre carboidratos com fibras e proteínas de qualidade. Evite bebidas açucaradas e comece as refeições pela salada.",
      alerta: "Picos repetidos de insulina impedem o corpo de queimar qualquer gordura corporal, aumentam a fome compulsiva e geram cansaço crônico."
    },
    {
      id: 5,
      name: "Tireoide (T3 e T4)",
      badge: "O Termostato do Metabolismo",
      icon: "ri-fire-line",
      color: "#7c5295",
      descricao: "A tireoide dita a velocidade de cada célula do seu corpo. Após os 40 anos, o risco de desaceleração (hipotireoidismo subclínico) aumenta substancialmente entre as mulheres.",
      beneficios: "Quando bem nutrida, garante energia radiante o dia todo, intestino regular, cabelos fortes e peso sob controle.",
      acao: "Garanta selênio diário (1 a 2 castanhas-do-pará por dia) e zinco, essenciais para a enzima que converte o T4 inativo no potente T3 ativo.",
      alerta: "Sinais clássicos: cansaço que não melhora com sono, unhas fracas, queda de cabelo anormal, pele áspera e intestino preguiçoso."
    }
  ],

  viloes: [
    {
      id: 1,
      num: "01",
      nome: "Açúcar e Carboidratos Refinados",
      efeito: "Pão branco, doces, sucos e massas refinadas geram picos rápidos de insulina, inflamação crônica e acúmulo de gordura no abdômen. Alimentam bactérias nocivas no intestino.",
      substituto: "Substitua por aveia em flocos, batata-doce, arroz integral, quinoa e frutas com casca ricas em fibras.",
      dica: "Sempre que consumir carboidratos, associe a uma proteína ou gordura boa (como azeite ou sementes) para diminuir o índice glicêmico."
    },
    {
      id: 2,
      num: "02",
      nome: "Álcool",
      efeito: "O fígado prioriza metabolizar o álcool antes de qualquer função, paralisando o detox de estrogênio. Isso faz o estrogênio excedente recircular no sangue, gerando inchaço, calorões noturnos e irritabilidade.",
      substituto: "Água com gás, limão espremido e alecrim; kombuchás sem açúcar ou chás gelados botânicos.",
      dica: "Após os 40, mesmo uma única taça diária de vinho pode sabotar a fase profunda do sono REM e amplificar os sintomas hormonais."
    },
    {
      id: 3,
      num: "03",
      nome: "Ultraprocessados e Gorduras Trans",
      efeito: "Alimentos empacotados, frituras e conservantes carregam gorduras que promovem inflamação sistêmica e contêm disruptores endócrinos químicos.",
      substituto: "Comida de verdade: carnes frescas, ovos caipiras, sementes, azeite de oliva e hortaliças da estação.",
      dica: "Regra básica do protocolo: descasque mais e desembale menos."
    },
    {
      id: 4,
      num: "04",
      nome: "Estresse Crônico",
      efeito: "O cortisol elevado por meses consome matéria-prima que iria para a progesterona ('roubo do cortisol'), enfraquece a tireoide e destrói o sono reparador.",
      substituto: "Micro-pausas de respiração 4-7-8, silêncio matinal de 10 minutos e caminhadas curtas ao ar livre.",
      dica: "Dizer 'não' para excessos de compromissos é uma prescrição hormonal após os 40 anos."
    },
    {
      id: 5,
      num: "05",
      nome: "Privação de Sono",
      efeito: "Uma única noite mal dormida eleva a grelina (fome descontrolada) e reduz a leptina (saciedade), bloqueando a síntese de melatonina e hormônio do crescimento (GH).",
      substituto: "Higiene do sono rigorosa: quarto 100% escuro, fresco (18-22°C) e banho morno antes de deitar.",
      dica: "O sono não é perda de tempo, é reconstrução e faxina bioquímica do cérebro e dos ovários."
    },
    {
      id: 6,
      num: "06",
      nome: "Sedentarismo",
      efeito: "A partir dos 40, perde-se até 1% de massa muscular ao ano se não houver estímulo. O músculo é a maior 'usina' de queima de glicose e proteção óssea do corpo.",
      substituto: "Treinos de força simples (musculação, pilates ou peso corporal) 3 vezes na semana + passos diários.",
      dica: "Massa magra é a sua poupança de longevidade e o melhor antídoto contra a flacidez e o ganho de peso."
    },
    {
      id: 7,
      num: "07",
      nome: "Disruptores Endócrinos Ambientais",
      efeito: "Toxinas como BPA em plásticos aquecidos, ftalatos em cosméticos sintéticos e pesticidas mimetizam o estrogênio no organismo (xenoestrogênios), gerando desregulação celular.",
      substituto: "Troque recipientes plásticos por potes de vidro para aquecer comida; prefira garrafas de inox ou vidro.",
      dica: "Lave muito bem frutas como morango, uva e maçã, ou dê preferência a itens orgânicos locais."
    }
  ],

  alimentos: [
    {
      id: 1,
      nome: "Linhaça Dourada",
      categoria: "Estrogênio Saudável",
      tag: "ESTROGÊNIO",
      image: "assets/foods/01_linhaca.jpg",
      porcao: "1 colher de sopa triturada por dia",
      propriedades: "Riquíssima em lignanas (fitoestrógenos naturais que equilibram os receptores celulares) e ácido graxo ômega-3 anti-inflamatório.",
      comoConsumir: "Moa na hora ou guarde na geladeira em pote escuro. Polvilhe no iogurte, salada de frutas ou bata no smoothie matinal."
    },
    {
      id: 2,
      nome: "Salmão e Sardinha",
      categoria: "Anti-inflamatório",
      tag: "ANTI-INFLAMATÓRIO",
      image: "assets/foods/02_salmao.jpg",
      porcao: "2 a 3 porções por semana",
      propriedades: "Fontes de ômega-3 ativo (EPA e DHA) que desinflamam o endotélio vascular e as articulações. Fornecem vitamina D pura precursora hormonal.",
      comoConsumir: "Grelhado ao azeite, assado com ervas ou sardinhas frescas/conservadas em azeite de oliva extra virgem."
    },
    {
      id: 3,
      nome: "Brócolis e Couve",
      categoria: "Detox Hepático",
      tag: "DETOX ESTROGÊNIO",
      image: "assets/foods/03_brocolis.jpg",
      porcao: "Diariamente ou 4-5x na semana",
      propriedades: "Contêm DIM (diindolilmetano) e sulforafano, que ativam a fase 2 do fígado para eliminar o estrogênio envelhecido e oxidado.",
      comoConsumir: "Cozinhe levemente no vapor (al dente) para preservar as enzimas ativas e finalize com um fio de azeite e gotas de limão."
    },
    {
      id: 4,
      nome: "Ovos Caipiras Inteiros",
      categoria: "Precursor Hormonal",
      tag: "PRECURSOR HORMONAL",
      image: "assets/foods/04_ovos.jpg",
      porcao: "2 ovos por dia",
      propriedades: "A gema contém colesterol saudável — o substrato indispensável para o corpo fabricar estrogênio, progesterona e testosterona, além de colina para o cérebro.",
      comoConsumir: "Mexidos com cúrcuma, cozidos com azeite ou pochê. Não descarte a gema!"
    },
    {
      id: 5,
      nome: "Cúrcuma (Açafrão-da-Terra)",
      categoria: "Anti-inflamatório",
      tag: "ANTI-INFLAMATÓRIO",
      image: "assets/foods/05_curcuma.jpg",
      porcao: "1 colher de chá diária",
      propriedades: "A curcumina é um dos anti-inflamatórios naturais mais potentes da ciência, atuando no alívio de dores articulares e proteção hepática.",
      comoConsumir: "SEGREDO DE OURO: Combine sempre com uma pitada de pimenta-do-reino (piperina) e azeite/gordura para aumentar a absorção em até 2000%."
    },
    {
      id: 6,
      nome: "Grão-de-Bico e Lentilha",
      categoria: "Fitoestrógenos",
      tag: "FITOESTRÓGENOS",
      image: "assets/foods/06_grao_de_bico.jpg",
      porcao: "3 a 4x na semana",
      propriedades: "Ricos em isoflavonas e fibras solúveis que alimentam o microbioma intestinal e retardam a absorção dos carboidratos, estabilizando a glicemia.",
      comoConsumir: "Em saladas frescas, cozidos com legumes e alho, ou na forma de pasta cremosa (homus caseiro)."
    },
    {
      id: 7,
      nome: "Azeite de Oliva Extra Virgem",
      categoria: "Cardio & Anti-inflamatório",
      tag: "CARDIO & METABOLISMO",
      image: "assets/foods/07_azeite.jpg",
      porcao: "2 colheres de sopa ao dia",
      propriedades: "Gordura monoinsaturada pura com ácido oleico e polifenóis protetores do coração, que facilitam a absorção das vitaminas lipossolúveis (A, D, E, K).",
      comoConsumir: "Preferencialmente cru sobre pratos prontos, legumes e saladas. Armazene em garrafa de vidro escura."
    },
    {
      id: 8,
      nome: "Castanha-do-Pará",
      categoria: "Tireoide",
      tag: "TIREOIDE",
      image: "assets/foods/08_castanha.jpg",
      porcao: "Exatamente 1 a 2 unidades ao dia",
      propriedades: "A maior fonte alimentar de selênio do planeta. O selênio ativa a enzima desiodase, que converte o T4 no hormônio ativo T3.",
      comoConsumir: "Consuma pura no lanche da tarde ou picada no café da manhã. Atenção: nunca ultrapasse 3 unidades para evitar excesso."
    },
    {
      id: 9,
      nome: "Chá Verde",
      categoria: "Metabolismo & Foco",
      tag: "METABOLISMO",
      image: "assets/foods/09_cha_verde.jpg",
      porcao: "2 a 3 xícaras até às 14h",
      propriedades: "Rico em epigalocatequina-galato (EGCG) e L-teanina, aminoácido que relaxa a mente mantendo a concentração sem agitação nervosa.",
      comoConsumir: "Infunda a água antes de ferver (80°C) por 3 minutos com folhas frescas ou sachê puro. Evite consumir após as 14h para não atrapalhar o sono."
    },
    {
      id: 10,
      nome: "Abacate",
      categoria: "Magnésio e Cortisol",
      tag: "MAGNÉSIO & CORTISOL",
      image: "assets/foods/10_abacate.jpg",
      porcao: "1/4 a 1/2 unidade ao dia",
      propriedades: "Carregado de gorduras boas, potássio, magnésio e vitamina E antioxidante que modulam picos de cortisol e hidratam a derme de dentro para fora.",
      comoConsumir: "Amassado com limão e sal rosa, em fatias com ovos ou batido com leite vegetal."
    },
    {
      id: 11,
      nome: "Espinafre e Folhas Escuras",
      categoria: "Magnésio e Progesterona",
      tag: "MAGNÉSIO & PROGESTERONA",
      image: "assets/foods/11_espinafre.jpg",
      porcao: "Generosa porção diária",
      propriedades: "O magnésio presente na clorofila é mineral-chave para a síntese de progesterona, além de relaxar a musculatura e combater cãibras noturnas.",
      comoConsumir: "Refogado rapidamente no azeite com alho, cru em sucos verdes ou em omeletes nutritivas."
    },
    {
      id: 12,
      nome: "Kefir e Iogurte Natural",
      categoria: "Intestino e Serotonina",
      tag: "INTESTINO & SEROTONINA",
      image: "assets/foods/12_kefir.jpg",
      porcao: "1 pote (150-200ml) diário",
      propriedades: "70% a 80% da serotonina (neurotransmissor do bem-estar) é modulada no intestino. Os probióticos do kefir fortalecem a barreira intestinal e o estroboloma.",
      comoConsumir: "Natural sem açúcar, acompanhado de sementes (linhaça, chia) e frutas vermelhas frescas."
    }
  ],

  movimento: {
    regraDeOuro: "Intensidade moderada com consistência diária supera treinos exaustivos esporádicos. O objetivo é sinalizar renovação metabólica para o corpo, e não entrar em estado de alerta que dispara o cortisol.",
    modalidades: [
      {
        nome: "Treino de Força (Musculação / Funcional)",
        frequencia: "3x por semana (40 min)",
        icon: "ri-weight-line",
        destaque: "O exercício mais importante após os 40",
        beneficios: [
          "Preserva e regenera a massa muscular perdida na perimenopausa",
          "Melhora a sensibilidade das células à insulina (evita gordura na barriga)",
          "Aumenta a densidade mineral óssea prevenindo osteopenia e osteoporose",
          "Acelera a taxa metabólica basal mesmo em repouso"
        ],
        comoPraticar: "Priorize movimentos compostos: agachamentos, flexões na parede/chão, remadas e elevações pélvicas. Cargas moderadas focando na execução correta."
      },
      {
        nome: "Caminhada e Cardio Moderado",
        frequencia: "30 a 40 min (3 a 4x por semana)",
        icon: "ri-walk-line",
        destaque: "A queima inteligente que não estressa o corpo",
        beneficios: [
          "Melhora a circulação cardiovascular e oxigenação celular",
          "Queima gordura sem disparar o cortisol de alarme",
          "Pode ser substituída por bicicleta suave, natação recreativa ou dança",
          "Clareia a mente e combate a névoa cerebral"
        ],
        comoPraticar: "Ritmo da 'conversa possível': velocidade na qual você consegue conversar sem ficar ofegante nem perder o fôlego."
      },
      {
        nome: "Yoga, Pilates e Alongamento",
        frequencia: "2 a 3x por semana (20-30 min)",
        icon: "ri-mental-health-fill",
        destaque: "Ativação do freio biológico parassimpático",
        beneficios: [
          "Ativa o nervo vago e desativa a resposta de luta-ou-fuga do cortisol",
          "Alivia tensões posturais nas costas, pescoço e quadris",
          "Estudos comprovam alívio direto na intensidade das ondas de calor",
          "Prepara o corpo para noites de sono profundo e sem sobressaltos"
        ],
        comoPraticar: "Sessões matinais para alongar ou uma sequência suave de 15 a 20 minutos antes de se preparar para dormir."
      }
    ],
    alertaCardio: {
      titulo: "Atenção ao Cardio Excessivo de Alta Intensidade",
      texto: "Treinos longos de alta intensidade (HIIT extenuante, corridas longas diárias) sem recuperação adequada elevam cronicamente o cortisol, pioram o catabolismo muscular e causam mais cansaço e acúmulo de gordura. Se você gosta de corrida/HIIT, limite a 1-2x por semana e priorize o descanso."
    }
  },

  rotinas: [
    {
      id: "sono",
      num: "01",
      titulo: "Protocolo do Sono Hormonal",
      chamada: "Dormir bem é o primeiro passo para um corpo em equilíbrio.",
      subtitulo: "Durante o sono profundo o corpo produz melatonina e GH, repõe progesterona e modula o cortisol.",
      passos: [
        { titulo: "Horário fixo para dormir e acordar", desc: "Mantenha a regularidade mesmo nos finais de semana para calibrar seu relógio circadiano central." },
        { titulo: "7 a 9 horas de descanso real", desc: "Mulheres a partir dos 40 precisam de tempo biológico maior para reparação mitocondrial." },
        { titulo: "Quarto escuro e fresco (18°C a 22°C)", desc: "A melatonina só é sintetizada na ausência de luz. Use cortina blackout ou máscara de dormir de seda." },
        { titulo: "Desconexão de telas 60 min antes", desc: "A luz azul suprime a melatonina e engana o cérebro dizendo que ainda é meio-dia." },
        { titulo: "Chá calmante aliado", desc: "Chá de camomila, melissa, valeriana ou maracujá após as 20h. Sem cafeína após as 14h." }
      ]
    },
    {
      id: "estresse",
      num: "02",
      titulo: "Protocolo Anti-Estresse (Regulação do Cortisol)",
      chamada: "Um sistema nervoso calmo te dá mais energia, clareza e controle hormonal.",
      subtitulo: "Práticas diárias ensinam o seu corpo a desarmar o alarme de estresse e voltar à restauração.",
      ferramentas: [
        {
          nome: "Respiração 4-7-8 (2x ao dia)",
          desc: "Inspire pelo nariz por 4 segundos, segure o ar por 7 segundos e expire suavemente pela boca por 8 segundos. 5 repetições estimulam o nervo vago e diminuem o cortisol em minutos.",
          tipo: "respiracao"
        },
        {
          nome: "10 Minutos de Meditação ou Silêncio",
          desc: "Sente-se confortavelmente, feche os olhos e apenas observe o ritmo natural da respiração sem julgar os pensamentos.",
          tipo: "silencio"
        },
        {
          nome: "Diário de 3 Gratidões por Dia",
          desc: "Anotar 3 coisas boas antes de dormir altera os padrões neuroquímicos e interrompe a ruminação ansiosa noturna.",
          tipo: "gratidao"
        },
        {
          nome: "Contato com a Natureza (20 min)",
          desc: "Pisar na grama, passear em parque arborizado ou respirar ar livre diminui comprovadamente os marcadores inflamatórios.",
          tipo: "natureza"
        }
      ]
    },
    {
      id: "luz",
      num: "03",
      titulo: "Protocolo da Luz Solar (Ritmo Circadiano)",
      chamada: "A luz natural hoje programa os seus hormônios e a sua energia de amanhã.",
      subtitulo: "A luz solar matinal é o marcapasso biológico que regula o cortisol da disposição e a melatonina da noite.",
      passos: [
        { titulo: "15 a 20 minutos de sol pela manhã", desc: "Preferencialmente antes das 10h, na pele dos braços e pernas, sem óculos escuros por alguns minutos." },
        { titulo: "Primeiros 30 minutos sem celular", desc: "Permita que o cortisol matinal suba naturalmente pelo sol, e não pelo estresse de notificações." },
        { titulo: "Vitamina D em níveis ótimos", desc: "Converse com seu médico para manter a vitamina D no sangue em níveis protetores (40 a 60 ng/mL)." },
        { titulo: "Iluminação quente e indireta à noite", desc: "Troque lâmpadas brancas fortes por luminárias amarelas suaves após as 19h para preparar a melatonina." }
      ]
    }
  ],

  plano7Dias: [
    {
      dia: 1,
      semana: "Segunda-feira",
      foco: "Reiniciar o Metabolismo",
      frase: "Disciplina hoje, liberdade amanhã. Cada refeição é uma oportunidade de cuidar de você.",
      cafe: {
        titulo: "Ovos Mexidos Funcionais",
        descricao: "2 ovos mexidos com cúrcuma + 1 fatia de pão 100% integral + 1/2 abacate fatiado + 1 xícara de chá verde.",
        imagem: "assets/meals/dia_1_cafe.jpg"
      },
      almoco: {
        titulo: "Frango com Brócolis & Quinoa",
        descricao: "Filé de frango grelhado + brócolis no vapor regado com azeite extra virgem + 3 colheres de arroz integral ou quinoa + salada verde farta.",
        imagem: "assets/meals/dia_1_almoco.jpg"
      },
      lanche: {
        titulo: "Tigela de Iogurte com Linhaça",
        descricao: "Iogurte natural integral + 1 colher de sopa de linhaça dourada triturada + 2 castanhas-do-pará picadas.",
        imagem: "assets/meals/dia_1_lanche.jpg"
      },
      jantar: {
        titulo: "Salmão com Cúrcuma & Espinafre",
        descricao: "Posta de salmão grelhada com cúrcuma e azeite + espinafre refogado no alho + 1 porção média de batata-doce assada.",
        imagem: "assets/meals/dia_1_jantar.jpg"
      },
      movimento: "Treino de força (musculação/funcional) — 40 min",
      noite: "Desligar todas as telas após as 22h + chá de camomila morno"
    },
    {
      dia: 2,
      semana: "Terça-feira",
      foco: "Movimento Suave & Detox",
      frase: "Movimento hoje, mais energia amanhã. Seu corpo responde com vitalidade ao seu carinho.",
      cafe: {
        titulo: "Super Smoothie Verde",
        descricao: "Vitamina de kefir com espinafre fresco, 1/2 banana madura, 1 colher de linhaça triturada e 1 castanha-do-pará batidos.",
        imagem: "assets/meals/dia_2_cafe.jpg"
      },
      almoco: {
        titulo: "Lentilhas com Atum & Couve",
        descricao: "Lentilha cozida com temperos naturais + posta de atum fresco ou conservado em azeite + couve refogada no alho com azeite.",
        imagem: "assets/meals/dia_2_almoco.jpg"
      },
      lanche: {
        titulo: "Guacamole Rápido com Torradas",
        descricao: "Abacate amassado com gotas de limão e pitada de sal rosa + 2 torradas de aveia/integrais + 1 xícara de chá verde.",
        imagem: "assets/meals/dia_2_lanche.jpg"
      },
      jantar: {
        titulo: "Sopa Nutritiva de Legumes & Grão-de-Bico",
        descricao: "Sopa caseira de abobrinha, cenoura e chuchu com grão-de-bico cozido + 1 ovo cozido fatiado por cima e fio de azeite cru.",
        imagem: "assets/meals/dia_2_jantar.jpg"
      },
      movimento: "Caminhada em ritmo confortável — 35 min",
      noite: "Sol matinal de 15 min pela manhã + descanso noturno"
    },
    {
      dia: 3,
      semana: "Quarta-feira",
      foco: "Menos Inflamação, Mais Clareza",
      frase: "Constância gera resultados reais. Pequenas escolhas constroem sua longevidade.",
      cafe: {
        titulo: "Parfait de Frutas Vermelhas",
        descricao: "Iogurte natural com morangos ou mirtilos picados + 1 colher de sobremesa de sementes de chia + mix de castanhas trituradas.",
        imagem: "assets/meals/dia_3_cafe.jpg"
      },
      almoco: {
        titulo: "Peito de Frango com Quinoa Real",
        descricao: "Peito de frango temperado com ervas finas grelhado + 3 colheres de quinoa cozida + salada generosa de folhas verde-escuras com azeite.",
        imagem: "assets/meals/dia_3_almoco.jpg"
      },
      lanche: {
        titulo: "Shake Verde Revigorante",
        descricao: "Shake cremoso de espinafre, 1/2 maçã verde, 1/2 banana e 150ml de leite de amêndoas ou leite vegetal sem açúcar.",
        imagem: "assets/meals/dia_3_lanche.jpg"
      },
      jantar: {
        titulo: "Peixe Branco Grelhado com Legumes",
        descricao: "Filé de peixe branco (tilápia ou pescada) grelhado + legumes variados no vapor (cenoura, abobrinha) + pequena porção de arroz integral.",
        imagem: "assets/meals/dia_3_jantar.jpg"
      },
      movimento: "Treino de resistência / funcional — 40 min",
      noite: "Sem telas após as 22h + leitura leve na cama"
    },
    {
      dia: 4,
      semana: "Quinta-feira",
      foco: "Antiestresse & Relaxamento",
      frase: "Mente mais leve, corpo mais forte. Cuidar das suas emoções é parte dos seus resultados hormonais.",
      cafe: {
        titulo: "Mingau Salgado Funcional & Ovo",
        descricao: "Aveia cozida em água com folhas de espinafre picadas, cúrcuma e azeite + 1 ovo cozido de gema cremosa.",
        imagem: "assets/meals/dia_4_cafe.jpg"
      },
      almoco: {
        titulo: "Sardinha em Azeite com Salada Colorida",
        descricao: "Sardinhas grelhadas ou em azeite de oliva + arroz integral + salada colorida de tomate-cereja, cebola roxa e rúcula fresca.",
        imagem: "assets/meals/dia_4_almoco.jpg"
      },
      lanche: {
        titulo: "Mix de Castanhas com Fruta Fresca",
        descricao: "1 castanha-do-pará + 3 nozes ou amêndoas + 1 maçã fresca ou pera fatiada.",
        imagem: "assets/meals/dia_4_lanche.jpg"
      },
      jantar: {
        titulo: "Omelete de Espinafre com Batata-Doce",
        descricao: "Omelete de 2 ovos com recheio farto de espinafre refogado e lascas de queijo branco + rodelas de batata-doce assada.",
        imagem: "assets/meals/dia_4_jantar.jpg"
      },
      movimento: "Caminhada relaxante na natureza ou parque — 40 min",
      noite: "Diário de gratidão: anote as 3 maiores bênçãos do seu dia antes de dormir"
    },
    {
      dia: 5,
      semana: "Sexta-feira",
      foco: "Energia Estável & Disposição",
      frase: "Disciplina hoje, resultados amanhã. Grandes transformações nascem da repetição diária.",
      cafe: {
        titulo: "Tigela Quente de Aveia & Canela",
        descricao: "Aveia cozida com leite vegetal, rodelas de banana, sementes de chia, canela em pó termogênica e castanhas picadas.",
        imagem: "assets/meals/dia_5_cafe.jpg"
      },
      almoco: {
        titulo: "Peixe com Brócolis & Quinoa",
        descricao: "Filé de salmão ou peixe grelhado + quinoa aromática + brócolis no vapor com azeite de oliva e salada fresca de folhas.",
        imagem: "assets/meals/dia_5_almoco.jpg"
      },
      lanche: {
        titulo: "Smoothie Cremoso de Frutas Vermelhas",
        descricao: "Smoothie espesso de frutas vermelhas batidas com iogurte natural integral e 1 colher de chá de sementes de chia.",
        imagem: "assets/meals/dia_5_lanche.jpg"
      },
      jantar: {
        titulo: "Iscas de Carne com Legumes Salteados",
        descricao: "Carne magra (patinho ou filé mignon) salteada no azeite com tiras de pimentão, abobrinha crocante e salada verde mista.",
        imagem: "assets/meals/dia_5_jantar.jpg"
      },
      movimento: "Treino de força / musculação — 40 min",
      noite: "Desconexão de telas às 22h + banho morno relaxante"
    },
    {
      dia: 6,
      semana: "Sábado",
      foco: "Lazer com Saúde & Presença",
      frase: "Equilíbrio também é liberdade. Cuidar de você hoje te dá energia para aproveitar a vida ao máximo.",
      cafe: {
        titulo: "Iogurte Especial com Frutas & Granola",
        descricao: "Tigela de iogurte natural com morangos e bananas fatiadas, granola artesanal sem açúcar e sementes de chia.",
        imagem: "assets/meals/dia_6_cafe.jpg"
      },
      almoco: {
        titulo: "Frango Suculento com Batata Assada",
        descricao: "Sobrecoxa ou filé de frango grelhado + cubos de batata-doce assada com alecrim + salada de folhas com tomate-cereja e azeite.",
        imagem: "assets/meals/dia_6_almoco.jpg"
      },
      lanche: {
        titulo: "Crudités de Cenoura com Homus",
        descricao: "Palitos crocantes de cenoura e pepino fresco mergulhados em homus caseiro de grão-de-bico com azeite.",
        imagem: "assets/meals/dia_6_lanche.jpg"
      },
      jantar: {
        titulo: "Peixe Assado com Ervas & Legumes",
        descricao: "Peixe branco ao forno com ramos de alecrim, azeite e ervas finas + legumes assados da estação + 2 colheres de quinoa.",
        imagem: "assets/meals/dia_6_jantar.jpg"
      },
      movimento: "Atividade prazerosa ao ar livre — 60 min (caminhada na praia, parque, praça)",
      noite: "Sem telas após as 22h; noite de repouso restaurador"
    },
    {
      dia: 7,
      semana: "Domingo",
      foco: "Equilíbrio, Celebração & Futuro",
      frase: "Você conseguiu! Sete dias de escolhas conscientes. Esse é o marco inicial de uma nova e extraordinária fase.",
      cafe: {
        titulo: "Pudim Gelado de Chia com Coco",
        descricao: "Pudim preparado na véspera com sementes de chia hidratadas no leite de coco natural + frutas vermelhas frescas + castanhas.",
        imagem: "assets/meals/dia_7_cafe.jpg"
      },
      almoco: {
        titulo: "Bowl Completo de Frango & Abacate",
        descricao: "Frango desfiado ou grelhado + quinoa + salada colorida de alface, tomate, cenoura ralada e fatias de abacate com azeite extra virgem.",
        imagem: "assets/meals/dia_7_almoco.jpg"
      },
      lanche: {
        titulo: "Salada de Frutas com Chia & Castanhas",
        descricao: "Saladinha de frutas da estação (mamão, maçã, melão) salpicada com chia e 1 punhado de castanhas picadas.",
        imagem: "assets/meals/dia_7_lanche.jpg"
      },
      jantar: {
        titulo: "Sopa Revitalizante de Legumes & Frango",
        descricao: "Sopa aromática de legumes frescos com frango desfiado, folhas verdes cozidas no caldo e um fio generoso de azeite cru.",
        imagem: "assets/meals/dia_7_jantar.jpg"
      },
      movimento: "Movimento livre — 40 min (passeio leve, bike ou alongamento suave)",
      noite: "Sem tela após 22h. Celebre suas vitórias e planeje a próxima semana!"
    }
  ],

  listaCompras: [
    {
      setor: "Hortifrúti (Feira / Vegetais & Frutas)",
      icon: "ri-plant-line",
      itens: [
        "Espinafre fresco (2 a 3 maços)",
        "Couve-manteiga (1 maço)",
        "Brócolis frescos (2 cabeças)",
        "Folhas verdes variadas (alface, rúcula, agrião)",
        "Abacates (2 a 3 unidades)",
        "Batata-doce (1 a 1,5 kg)",
        "Cenouras e pepinos (para saladas e lanches)",
        "Tomate-cereja e cebola roxa",
        "Frutas vermelhas (morangos, mirtilos frescos ou congelados)",
        "Bananas, maçãs e limões frescos"
      ]
    },
    {
      setor: "Proteínas & Peixes",
      icon: "ri-restaurant-line",
      itens: [
        "Ovos caipiras frescos (2 a 3 dúzias)",
        "Filés de peito de frango (1 a 1,5 kg)",
        "Salmão ou peixe gordo rico em ômega-3 (2 a 3 postas)",
        "Peixe branco leve (tilápia, linguado ou pescada - 500g)",
        "Sardinhas frescas ou em azeite de oliva",
        "Carne bovina magra (patinho ou filé - 400g)",
        "Atum fresco ou enlatado em azeite puro"
      ]
    },
    {
      setor: "Grãos, Sementes & Oleaginosas",
      icon: "ri-seedling-line",
      itens: [
        "Linhaça dourada inteira (pacote 250g)",
        "Sementes de chia (pacote 200g)",
        "Castanhas-do-pará frescas (pacote 150g)",
        "Mix de nozes e amêndoas sem sal",
        "Aveia em flocos grossos (500g)",
        "Quinoa em grãos (500g)",
        "Arroz integral (1 kg)",
        "Grão-de-bico e lentilhas secas (500g cada)"
      ]
    },
    {
      setor: "Laticínios Fermentados & Gorduras Boas",
      icon: "ri-drop-line",
      itens: [
        "Azeite de oliva extra virgem (acidez < 0,5% em vidro escuro)",
        "Iogurte natural integral sem açúcar (4 a 6 potes)",
        "Kefir de leite artesanal ou pasteurizado sem sabor",
        "Leite vegetal sem açúcar (amêndoas, coco ou aveia)",
        "Queijo branco fresco ou queijo de cabra suave"
      ]
    },
    {
      setor: "Ervas, Chás & Especiarias Hormonais",
      icon: "ri-cup-line",
      itens: [
        "Cúrcuma pura em pó (açafrão-da-terra de boa procedência)",
        "Pimenta-do-reino moída na hora (piperina)",
        "Chá verde de boa qualidade (folhas ou sachê puro)",
        "Chá de camomila, melissa ou valeriana para a noite",
        "Canela pura em pó (do ceilão se possível)"
      ]
    }
  ],

  examesRecomendados: [
    { nome: "Estradiol (E2)", motivo: "Mede o nível do principal estrogênio e sinaliza a flutuação da perimenopausa." },
    { nome: "Progesterona", motivo: "Verifica se a fase lútea está ocorrendo e se há déficit do hormônio calmante." },
    { nome: "FSH e LH", motivo: "Hormônios hipofisários que aumentam quando os ovários reduzem a atividade." },
    { nome: "TSH, T3 Livre e T4 Livre", motivo: "Painel da tireoide para afastar hipotireoidismo subclínico ou fadiga metabólica." },
    { nome: "Insulina em Jejum e Glicemia", motivo: "Identifica resistência insulínica precocemente, antes do pré-diabetes." },
    { nome: "Vitamina D (25-hidroxivitamina D)", motivo: "Essencial como pró-hormônio na imunidade, ossos e humor (ideal entre 40-60 ng/mL)." },
    { nome: "Painel Lipídico Completo & PCR", motivo: "Avalia a saúde cardiovascular e marcadores de inflamação subclínica sistêmica." }
  ]
};
