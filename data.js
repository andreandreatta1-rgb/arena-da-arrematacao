import { SEMANA1 } from "./data/semana1.js";

export const QUIZ_PASSING_SCORE = 70;
export const TOTAL_WEEKS = 8;
export const TRACK_ORDER = ["leilao", "house_flipping"];

function buildStudyModule({
  lesson,
  requiredMaterials,
  summary,
  caseStudy,
  absorptionTest,
  resources = [],
  andreNotes = {},
}) {
  return {
    lesson,
    requiredMaterials,
    summary,
    caseStudy,
    absorptionTest,
    resources,
    andreNotes,
  };
}

const EMPTY_STUDY_MODULE = buildStudyModule({
  lesson: "Semana ainda sem conteudo detalhado.",
  requiredMaterials: [],
  summary: [],
  caseStudy: {
    scenario: "Sem caso pratico configurado.",
    deliverable: "Sem entrega definida.",
    checkpoints: [],
  },
  absorptionTest: {
    prompt: "Sem teste de absorcao configurado.",
    evidence: [],
    success: "Adicione um modulo de estudo para esta semana.",
  },
  resources: [],
});

function buildMaterialViewerHref(trackId, week, section = "overview") {
  return `./material.html?track=${encodeURIComponent(trackId)}&week=${week}&section=${encodeURIComponent(section)}`;
}

function buildGuideResource(trackId, week, section, title, kind, description, actionLabel) {
  return {
    title,
    kind,
    description,
    href: buildMaterialViewerHref(trackId, week, section),
    actionLabel,
    newTab: true,
    previewType: "guide",
    section,
  };
}

function buildYoutubeResource({
  title,
  kind,
  description,
  youtubeId,
  actionLabel = "Assistir video",
  source,
  previewSummary = [],
}) {
  return {
    title,
    kind,
    description,
    href: `https://www.youtube.com/watch?v=${youtubeId}`,
    actionLabel,
    newTab: true,
    previewType: "youtube",
    youtubeId,
    source,
    previewSummary,
  };
}

function buildArticleResource({
  title,
  kind,
  description,
  href,
  actionLabel = "Abrir fonte",
  source,
  previewTitle,
  previewSummary = [],
}) {
  return {
    title,
    kind,
    description,
    href,
    actionLabel,
    newTab: true,
    previewType: "article",
    source,
    previewTitle,
    previewSummary,
  };
}

function buildPdfResource({
  title,
  kind,
  description,
  href,
  actionLabel = "Abrir PDF",
  source,
  previewSummary = [],
  previewType = "pdf",
}) {
  return {
    title,
    kind,
    description,
    href,
    actionLabel,
    newTab: true,
    previewType,
    source,
    previewSummary,
  };
}

const SEMANA1_HOUSES = {
  lesson: "03",
  materials: "04",
  case: "05",
  quiz: "08",
};

function getSemana1House(trackId, week, houseNumber) {
  if (Number(week) !== 1) return null;
  return SEMANA1?.[trackId]?.casas?.[houseNumber] || null;
}

function toStringArray(value) {
  return Array.isArray(value) ? value.filter(Boolean).map((item) => String(item)) : null;
}

function getYoutubeId(urlOrId = "") {
  const value = String(urlOrId).trim();
  if (!value) return "";

  const directIdMatch = value.match(/^[a-zA-Z0-9_-]{11}$/);
  if (directIdMatch) return value;

  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match?.[1]) return match[1];
  }

  return "";
}

function buildSemana1PreviewSummary(house) {
  return [house?.descricao].filter(Boolean);
}

function buildSemana1VideoResource(trackId, week) {
  const house = getSemana1House(trackId, week, SEMANA1_HOUSES.lesson);
  const youtubeId = getYoutubeId(house?.url_video);
  if (!house || !youtubeId) return null;

  return buildYoutubeResource({
    title: house.titulo || "Video da casa 03",
    kind: "Video",
    description: house.descricao || "Video configurado para a casa 03 da Semana 1.",
    youtubeId,
    source: "Semana 1",
    previewSummary: buildSemana1PreviewSummary(house),
  });
}

function buildSemana1PdfResource(trackId, week) {
  const house = getSemana1House(trackId, week, SEMANA1_HOUSES.materials);
  if (!house?.url_pdf) return null;

  return buildPdfResource({
    title: house.titulo || "Material fonte da casa 04",
    kind: "PDF fonte",
    description: "Arquivo original de apoio. A leitura principal agora acontece nas fichas da app.",
    href: house.url_pdf,
    actionLabel: "Abrir PDF original",
    source: "Semana 1",
    previewType: "source_pdf",
    previewSummary: buildSemana1PreviewSummary(house),
  });
}

function buildSemana1ConfiguredResources(trackId, week) {
  return [buildSemana1VideoResource(trackId, week), buildSemana1PdfResource(trackId, week)].filter(Boolean);
}

function normalizeQuizAnswer(rawAnswer, options) {
  if (typeof rawAnswer === "number" && Number.isFinite(rawAnswer)) {
    if (rawAnswer >= 1 && rawAnswer <= options.length) return rawAnswer - 1;
    if (rawAnswer >= 0 && rawAnswer < options.length) return rawAnswer;
  }

  const normalizedAnswer = String(rawAnswer || "").trim().toLowerCase();
  const answerIndex = options.findIndex((option) => String(option).trim().toLowerCase() === normalizedAnswer);
  return answerIndex >= 0 ? answerIndex : 0;
}

function buildSemana1Quiz(trackId, week) {
  const house = getSemana1House(trackId, week, SEMANA1_HOUSES.quiz);
  if (!Array.isArray(house?.quiz) || !house.quiz.length) return null;

  return house.quiz
    .map((question) => {
      const options = toStringArray(question.opcoes || question.options) || [];
      if (!question.pergunta && !question.question) return null;
      if (options.length < 2) return null;

      return {
        question: String(question.pergunta || question.question),
        options,
        answer: normalizeQuizAnswer(question.gabarito ?? question.answer, options),
        explanation: question.explicacao || question.explanation || "",
      };
    })
    .filter(Boolean);
}

function getSemana1QuizMeta(trackId, week) {
  const house = getSemana1House(trackId, week, SEMANA1_HOUSES.quiz);
  if (!house) return null;
  return {
    title: house.titulo || "Quiz da semana",
    description: house.descricao || "",
  };
}

function buildSemana1MaterialCards(house) {
  if (!Array.isArray(house?.fichas)) return [];

  return house.fichas
    .map((card) => ({
      title: String(card?.titulo || "").trim(),
      text: String(card?.texto || "").trim(),
      example: String(card?.exemplo || "").trim(),
      alert: String(card?.alerta || "").trim(),
    }))
    .filter((card) => card.title && card.text);
}

function buildSemana1MaterialsGuide(house) {
  if (!house) return null;

  const cards = buildSemana1MaterialCards(house);
  const checklist = toStringArray(house.checklist) || [];
  if (!cards.length && !checklist.length) return null;

  return {
    title: house.titulo || "Fichas da casa 04",
    description: house.descricao || "",
    format: house.formato || "fichas",
    cards,
    checklist,
    actionLabel: house.acao || "Marcar como entendido",
    sourceHref: house.url_pdf || "",
    sourceLabel: "PDF original",
  };
}

function buildSemana1StudyModule(trackId, week, baseModule) {
  const lessonHouse = getSemana1House(trackId, week, SEMANA1_HOUSES.lesson);
  const materialsHouse = getSemana1House(trackId, week, SEMANA1_HOUSES.materials);
  const caseHouse = getSemana1House(trackId, week, SEMANA1_HOUSES.case);
  const quizHouse = getSemana1House(trackId, week, SEMANA1_HOUSES.quiz);
  if (!lessonHouse && !materialsHouse && !caseHouse && !quizHouse) return baseModule;

  const caseCheckpoints = toStringArray(caseHouse?.checkpoints);
  const materialsGuide = buildSemana1MaterialsGuide(materialsHouse);

  return {
    ...baseModule,
    lesson: lessonHouse?.descricao || baseModule.lesson,
    ...(materialsGuide ? { materialsGuide } : {}),
    caseStudy: {
      ...baseModule.caseStudy,
      title: caseHouse?.titulo || baseModule.caseStudy?.title,
      scenario: caseHouse?.descricao || baseModule.caseStudy?.scenario,
      deliverable: caseHouse?.entrega || caseHouse?.deliverable || baseModule.caseStudy?.deliverable,
      checkpoints: caseCheckpoints || baseModule.caseStudy?.checkpoints || [],
    },
    absorptionTest: {
      ...baseModule.absorptionTest,
      prompt: quizHouse?.descricao || baseModule.absorptionTest?.prompt,
    },
    andreNotes: {
      ...(baseModule.andreNotes || {}),
      lesson: lessonHouse?.nota_andre || "",
      materials: materialsHouse?.nota_andre || "",
      case: caseHouse?.nota_andre || "",
      quiz: quizHouse?.nota_andre || "",
    },
  };
}

const PUBLIC_STUDY_RESOURCES = {
  leilao: {
    1: [
      buildYoutubeResource({
        title: "Mi Casa 174 com Priscila Perini",
        kind: "Video",
        description: "Panorama de entrada para quem quer entender leilao de imoveis do zero.",
        youtubeId: "3GU_UEOzKR8",
        source: "Mi Casa Podcast",
        previewSummary: [
          "Ajuda a entender o passo a passo para comecar com mais seguranca.",
          "Reforca edital, riscos, calculo de lance e diferenca entre judicial e extrajudicial.",
          "Boa entrada para ligar teoria da semana com linguagem mais acessivel.",
        ],
      }),
      buildArticleResource({
        title: "Para quem e indicado o leilao de imoveis?",
        kind: "Artigo",
        description: "Recorte do BidCast com Priscila Perini sobre perfil de quem pode investir.",
        href: "https://blog.superbid.net/para-quem-e-indicado-o-leilao-de-imoveis/",
        source: "Blog da Superbid",
        previewTitle: "Quem pode entrar nesse jogo?",
        previewSummary: [
          "Ajuda a quebrar o mito de que leilao serve apenas para empresas.",
          "Conecta o tema ao uso como investimento imobiliario.",
          "Serve como ponte para pensar perfil, objetivo e disciplina antes do primeiro lance.",
        ],
      }),
      buildPdfResource({
        title: "Arena da Arrematacao - fundamentos da jornada",
        kind: "PDF",
        description: "Material base da Arena para acompanhar a abertura da jornada sem sair da app.",
        href: "./materials/arena_da_arrematacao.pdf",
        source: "Arena da Arrematacao",
        previewSummary: [
          "Consolida o mapa basico de modalidades antes de entrar no detalhe do edital.",
          "Serve como consulta aberta para revisar lances, prazos e cuidados de entrada.",
          "Material local da jornada para a casa 04 da S1.",
        ],
      }),
    ],
    3: [
      buildArticleResource({
        title: "O que e um leilao de imoveis e como funciona?",
        kind: "Artigo",
        description: "Explicacao introdutoria de judicial vs extrajudicial em entrevista com Priscila.",
        href: "https://blog.superbid.net/o-que-e-um-leilao-de-imoveis-e-como-funciona-bidcast-101-priscila-perini/",
        source: "Blog da Superbid",
        previewTitle: "Judicial ou extrajudicial?",
        previewSummary: [
          "Resume a logica basica do leilao como resposta a uma divida.",
          "Ajuda a distinguir judicial e extrajudicial em linguagem simples.",
          "Serve para fixar a base da semana antes de entrar em edital e ocupacao.",
        ],
      }),
      buildArticleResource({
        title: "Como funciona a desocupacao do imovel?",
        kind: "Artigo",
        description: "Recorte do BidCast sobre ocupacao e desocupacao de imoveis arrematados.",
        href: "https://blog.superbid.net/como-funciona-a-desocupacao-do-imovel-bidcast-101-priscila-perini/",
        source: "Blog da Superbid",
        previewTitle: "Ocupacao e saida do problema",
        previewSummary: [
          "Ajuda a colocar ocupacao como parte da analise, nao como detalhe.",
          "Mostra que o risco juridico precisa entrar na conta do investidor.",
          "Boa leitura para antes de assumir desconto como lucro.",
        ],
      }),
    ],
    4: [
      buildArticleResource({
        title: "Dicas para colher informacoes sobre o imovel",
        kind: "Artigo",
        description: "Recorte do BidCast focado em diligencia e coleta de informacoes.",
        href: "https://blog.superbid.net/dicas-para-colher-informacoes-sobre-o-imovel-de-leilao/",
        source: "Blog da Superbid",
        previewTitle: "Diligencia antes da conta",
        previewSummary: [
          "Reforca visita, busca de informacao e leitura documental antes do lance.",
          "Conversa direto com a semana de matricula, onus e passivos.",
          "Funciona bem como checklist mental antes da precificacao.",
        ],
      }),
    ],
    5: [
      buildArticleResource({
        title: "Leilao de imoveis vale a pena?",
        kind: "Artigo",
        description: "Materia da Valor Investe com live de Priscila Perini sobre riscos e retorno.",
        href: "https://valorinveste.globo.com/produtos/imoveis/noticia/2021/09/30/live-leilao-de-imoveis-vale-a-pena-priscila-perini-responde.ghtml",
        source: "Valor Investe",
        previewTitle: "Vale a pena quando a conta fecha",
        previewSummary: [
          "Ajuda a ligar oportunidade com criterios reais de risco e retorno.",
          "Combina bem com a semana de teto de lance e margem de seguranca.",
          "Serve como reforco para evitar empolgacao com desconto bruto.",
        ],
      }),
      buildPdfResource({
        title: "Edital exemplo de alienacao extrajudicial",
        kind: "PDF",
        description: "Exemplo publico para treinar leitura de regras de lance e pagamento.",
        href: "https://s.superbid.net/event/651331/attachment/c745ea87-2ee3-426f-b4b0-a2db1fffb2f6.pdf",
        source: "Superbid",
        previewSummary: [
          "Treina leitura real de pagamento, comissao, datas e regras do evento.",
          "Ajuda a transformar teoria em checklist de edital antes do lance.",
          "Serve como ponte direta para usar a calculadora com mais criterio.",
        ],
      }),
    ],
  },
  house_flipping: {
    1: [
      buildYoutubeResource({
        title: "A verdade sobre house flipping",
        kind: "Video",
        description: "Panorama em video para entender compra, reforma e revenda como operacao de giro.",
        youtubeId: "WsxUSfUJnac",
        source: "PrimoCast",
        previewSummary: [
          "Ajuda a visualizar o modelo de negocio antes de entrar em orcamento e obra.",
          "Reforca que lucro no flip depende de compra, reforma, prazo e saida bem amarrados.",
          "Video principal da casa 03 da S1 na trilha de House Flipping.",
        ],
      }),
      buildArticleResource({
        title: "House flipping: comprar, reformar e revender da lucro?",
        kind: "Artigo",
        description: "Panorama de entrada sobre o modelo de house flipping no Brasil.",
        href: "https://investnews.com.br/financas/comprar-imovel-e-reformar-para-revenda-da-lucro-entenda-house-flipping/",
        source: "InvestNews",
        previewTitle: "O jogo do flip explicado",
        previewSummary: [
          "Ajuda a ligar compra, reforma e revenda como operacao de giro.",
          "Reforca que margem nasce mais na compra certa do que na venda heroica.",
          "Boa base para entender por que o produto final precisa ter demanda real.",
        ],
      }),
      buildArticleResource({
        title: "House flipping: investidores compram, reformam e lucram na venda",
        kind: "Artigo",
        description: "Materia sobre escolha do imovel, identidade da reforma e canal de venda.",
        href: "https://imoveis.estadao.com.br/decoracao-reforma-e-construcao/house-flipping-investidores-compram-imoveis-para-reformar-e-lucrar-na-venda/",
        source: "Estadao Imoveis",
        previewTitle: "Escolha do ativo e reforma com tese",
        previewSummary: [
          "Mostra que localizacao, engenharia do predio e perfil do comprador final importam juntos.",
          "Ajuda a tirar o flip do campo da empolgacao e colocar no campo da curadoria.",
          "Funciona bem como ponte entre modelo de negocio e execucao da reforma.",
        ],
      }),
      buildPdfResource({
        title: "Arena da Arrematacao - fundamentos da jornada",
        kind: "PDF",
        description: "Material base da Arena para conectar leilao, margem, reforma e saida desde a S1.",
        href: "./materials/arena_da_arrematacao.pdf",
        source: "Arena da Arrematacao",
        previewSummary: [
          "Ajuda a pensar a jornada completa antes de entrar no detalhe de obra.",
          "Mantem o PDF da casa 04 dentro da app, sem depender de download obrigatorio.",
          "Material local da jornada para a casa 04 da S1.",
        ],
      }),
    ],
    2: [
      buildArticleResource({
        title: "Saiba como avaliar um imovel para vender",
        kind: "Artigo",
        description: "Leitura sobre fatores de precificacao, comparaveis e tempo de venda.",
        href: "https://imoveis.estadao.com.br/compra/saiba-como-avaliar-um-imovel-para-vender/",
        source: "Estadao Imoveis",
        previewTitle: "Comparavel antes de opiniao",
        previewSummary: [
          "Ajuda a olhar metro quadrado, localizacao e estado de conservacao com mais criterio.",
          "Conversa direto com a semana de microregiao, liquidez e precificacao.",
          "Serve para montar uma leitura menos intuitiva e mais comparativa do bairro.",
        ],
      }),
      buildPdfResource({
        title: "Pesquisa de precificacao de imoveis no Brasil",
        kind: "PDF",
        description: "Deck com dados sobre precificacao, desconto e inseguranca na negociacao.",
        href: "https://publicfiles.data.quintoandar.com.br/research/pesquisa_precificacao_datafolha.pdf",
        source: "QuintoAndar Research",
        previewSummary: [
          "Mostra como compradores e vendedores lidam com preco, desconto e pesquisa.",
          "Ajuda a enxergar por que comparavel e margem de negociacao importam.",
          "Boa base de contexto para discutir liquidez e precificacao sem chute.",
        ],
      }),
    ],
    4: [
      buildArticleResource({
        title: "Quanto custa reformar um apartamento",
        kind: "Artigo",
        description: "Referencia para estimativa de custos e impacto da localizacao na obra.",
        href: "https://www.quintoandar.com.br/guias/manual-imobiliario/quanto-custa-reformar-apartamento/",
        source: "QuintoAndar",
        previewTitle: "Budget de obra sem fantasia",
        previewSummary: [
          "Ajuda a ligar custo de reforma com localizacao, material e mao de obra.",
          "Funciona como ponto de partida para montar um budget mais realista.",
          "Combina bem com a semana de reforma enxuta e controle de contingencia.",
        ],
      }),
      buildArticleResource({
        title: "Reforma de casa: o que realmente valoriza o imovel",
        kind: "Artigo",
        description: "Leitura sobre mudancas que podem aumentar percepcao de valor na venda.",
        href: "https://imoveis.estadao.com.br/investir-imoveis/reforma-de-casa-saiba-quais-mudancas-valorizam-o-imovel-para-a-venda/",
        source: "Estadao Imoveis",
        previewTitle: "Reformar para vender, nao para impressionar",
        previewSummary: [
          "Ajuda a separar o que valoriza venda do que vira vaidade.",
          "Reforca modernidade, seguranca e bem-estar como sinais percebidos pelo comprador.",
          "Boa leitura para decidir onde colocar budget de obra com mais retorno.",
        ],
      }),
      buildPdfResource({
        title: "Planner de reforma e checklist por etapas",
        kind: "PDF",
        description: "Mesmo guia com planner de obra, etapas e profissionais para acompanhar.",
        href: "https://www.triider.com.br/e-book-guia-de-reforma.pdf",
        source: "Triider",
        previewSummary: [
          "Ajuda a transformar obra em cronograma e nao em improviso.",
          "Traz etapas, autorizacoes e checklist que servem para governanca da reforma.",
          "Boa ancora para acompanhar prazo, entrega e ordem de servicos.",
        ],
      }),
    ],
    6: [
      buildArticleResource({
        title: "Quer vender sua casa mais rapido? Veja estrategias que funcionam",
        kind: "Artigo",
        description: "Leitura sobre apresentacao, preco e ajustes para acelerar venda.",
        href: "https://einvestidor.estadao.com.br/radar-einvestidor/vender-sua-casa-10-estrategias-realmente-funcionam/",
        source: "E-Investidor",
        previewTitle: "Saida mais rapida sem queimar margem",
        previewSummary: [
          "Ajuda a pensar venda como combinacao de apresentacao, preco e estrategia.",
          "Conversa com a semana de marketing, narrativa comercial e ajuste de rota.",
          "Boa base para evitar desconto impulsivo antes de revisar posicionamento.",
        ],
      }),
      buildPdfResource({
        title: "E-book de venda de imovel",
        kind: "PDF",
        description: "Guia com anuncio, visitas, negociacao e compromisso de compra e venda.",
        href: "https://www.quintoandar.com.br/guias/wp-content/uploads/2023/08/Content-Ebook-ComoVenderImovel-LOW.pdf",
        source: "QuintoAndar",
        previewSummary: [
          "Ajuda a organizar anuncio, visitas e negociacao como processo.",
          "Traz pontos sobre estado do imovel, preco e documentacao de fechamento.",
          "Funciona bem como apoio para semanas de venda e fechamento do flip.",
        ],
      }),
    ],
  },
};

function buildStudyResources(trackId, week, weekData) {
  const resources = [
    buildGuideResource(
      trackId,
      week,
      "overview",
      "Guia focado da semana",
      "Leitura",
      `Abrir o material completo de ${weekData.title} em modo concentrado.`,
      "Abrir guia",
    ),
    buildGuideResource(
      trackId,
      week,
      "summary",
      "Resumo executivo",
      "Resumo",
      "Revisar os pontos que precisam ficar claros antes da pratica.",
      "Abrir resumo",
    ),
    buildGuideResource(
      trackId,
      week,
      "case",
      "Caso pratico guiado",
      "Aplicacao",
      "Entrar no cenario da semana com checkpoints de entrega.",
      "Abrir caso",
    ),
    buildGuideResource(
      trackId,
      week,
      "test",
      "Checklist de absorcao",
      "Teste",
      "Confirmar o que voce precisa provar antes de marcar estudo concluido.",
      "Abrir checklist",
    ),
  ];

  const configuredResources = buildSemana1ConfiguredResources(trackId, week);
  const configuredPrimaryTypes = new Set(configuredResources.map((resource) => resource.previewType));
  const hasConfiguredVideo = configuredPrimaryTypes.has("youtube");
  const hasConfiguredPdf = configuredPrimaryTypes.has("pdf") || configuredPrimaryTypes.has("source_pdf");
  resources.push(...configuredResources);

  if (PUBLIC_STUDY_RESOURCES[trackId]?.[week]) {
    resources.push(
      ...PUBLIC_STUDY_RESOURCES[trackId][week].filter((resource) => {
        const replacedBySemana1File =
          Number(week) === 1 &&
          ((resource.previewType === "youtube" && hasConfiguredVideo) ||
            (resource.previewType === "pdf" && hasConfiguredPdf));
        return !replacedBySemana1File;
      }),
    );
  }

  if (trackId === "leilao" && week === 5) {
    resources.push({
      title: "Calculadora do leilao a vista",
      kind: "Planilha",
      description: "Planilha real para treinar lance maximo ajustado e margem de seguranca.",
      href: "./materials/calculadora_do_leilao_a_vista.xlsx",
      actionLabel: "Baixar planilha",
      download: true,
      newTab: true,
    });
  }

  return resources;
}

const STUDY_CONTENT = {
  leilao: {
    1: buildStudyModule({
      lesson:
        "Seu objetivo nesta abertura e entender como uma oportunidade nasce na mesa do investidor: modalidade, edital, forma de pagamento, risco de ocupacao e caminho ate a posse.",
      requiredMaterials: [
        "Ler 1 edital judicial, 1 edital extrajudicial e 1 pagina de venda direta.",
        "Montar um quadro simples com modalidade, pagamento, ocupacao e risco principal.",
        "Criar um glossario com os termos que aparecerem pela primeira vez.",
      ],
      summary: [
        "Modalidade muda risco, prazo e estrategia.",
        "Sem leitura do edital nao existe decisao segura.",
        "Desconto aparente sem contexto costuma ser armadilha.",
      ],
      caseStudy: {
        scenario:
          "Caso real do Andre: em uma mesma semana apareceram 3 imoveis no mesmo bairro: um judicial com prazo e rito mais longos, um extrajudicial ocupado com pagamento curto e uma venda direta com desconto menor, mas caminho de posse mais simples.",
        deliverable: "Classificar qual oportunidade merece diligencia primeiro e justificar por que desconto bruto nao decide sozinho.",
        checkpoints: [
          "Identificar a modalidade em menos de 30 segundos.",
          "Apontar o principal risco de cada opcao.",
          "Separar risco juridico, risco de ocupacao, forma de pagamento e velocidade de posse.",
          "Dizer qual oportunidade vai primeiro para a proxima etapa e por que.",
        ],
      },
      absorptionTest: {
        prompt:
          "Se alguem te mostrar um edital agora, voce consegue explicar qual modalidade ele representa e o que muda na pratica?",
        evidence: [
          "Explicar judicial, extrajudicial e venda direta com palavras simples.",
          "Citar 3 riscos que precisam ser lidos antes do lance.",
          "Fechar o quiz com 70+ e registrar um mapa da jornada.",
        ],
        success: "Absorveu bem quando deixa de olhar apenas o desconto e passa a olhar o processo.",
      },
    }),
    2: buildStudyModule({
      lesson:
        "Aqui voce sai do conceito e entra no rito. O foco e entender o fluxo judicial da arrematacao, onde o investidor pode se atrapalhar e quais condicoes precisam ser cumpridas sem improviso.",
      requiredMaterials: [
        "Estudar o fluxo do lance ate a homologacao da arrematacao.",
        "Separar os termos preco vil, remicao, impugnacao e arrematacao em um resumo proprio.",
        "Criar um checklist com impedimentos e condicoes de participacao.",
      ],
      summary: [
        "No judicial, processo importa tanto quanto preco.",
        "Preco baixo sem rito claro pode sair caro.",
        "Checklist juridico reduz erro emocional e operacional.",
      ],
      caseStudy: {
        scenario:
          "Um imovel parece muito barato, mas o edital traz regras especificas de pagamento, prazo e eventuais contestacoes.",
        deliverable: "Montar um parecer curto de pode seguir, precisa pausar ou deve descartar.",
        checkpoints: [
          "Mostrar onde o risco aparece no rito.",
          "Listar o que precisa ser conferido antes do lance.",
          "Dizer qual condicao faria voce sair da oportunidade.",
        ],
      },
      absorptionTest: {
        prompt:
          "Voce consegue narrar o caminho do leilao judicial do primeiro olhar no edital ate a arrematacao sem se perder?",
        evidence: [
          "Explicar o papel do edital, do juizo e do cumprimento das condicoes.",
          "Citar pelo menos 3 alertas de participacao.",
          "Fechar o quiz com 70+ sem depender de adivinhacao.",
        ],
        success: "Absorveu bem quando entende que o judicial exige disciplina de processo, nao so coragem para dar lance.",
      },
    }),
    3: buildStudyModule({
      lesson:
        "Nesta semana voce precisa dominar a logica do extrajudicial: consolidacao, leiloes sucessivos, dinamica de banco e risco real de ocupacao e debitos.",
      requiredMaterials: [
        "Comparar 2 editais de bancos diferentes e marcar o que muda entre eles.",
        "Desenhar uma timeline do procedimento do extrajudicial.",
        "Criar uma lista de alertas sobre ocupacao, debitos e custos de saida.",
      ],
      summary: [
        "No extrajudicial, detalhe contratual pesa muito.",
        "Consolidacao muda a leitura do bem e do risco.",
        "Ocupacao e debitos nunca podem ser tratados como detalhe.",
      ],
      caseStudy: {
        scenario:
          "Um banco anuncia duas rodadas de leilao para um apartamento ocupado, com valor atrativo e prazo curto para pagamento.",
        deliverable: "Definir se a oportunidade ainda faz sentido depois de colocar ocupacao e debitos no centro da conta.",
        checkpoints: [
          "Explicar a diferenca entre 1o e 2o leilao.",
          "Listar perguntas obrigatorias antes de qualquer lance.",
          "Dizer onde esta a margem de seguranca ou a falta dela.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue explicar por que um extrajudicial nao pode ser avaliado so pelo desconto?",
        evidence: [
          "Conectar consolidacao, edital e risco de ocupacao.",
          "Citar 3 custos ou incertezas que podem sobreviver ao lance.",
          "Fechar o quiz com 70+ e registrar um alerta padrao de risco.",
        ],
        success: "Absorveu bem quando passa a olhar banco, contrato e saida do problema como parte do mesmo pacote.",
      },
    }),
    4: buildStudyModule({
      lesson:
        "A semana da lupa. O alvo agora e aprender a ler matricula, onus, debitos e condicoes de posse como quem monta um diagnostico antes de investir.",
      requiredMaterials: [
        "Treinar leitura de 5 matriculas reais ou simuladas.",
        "Montar um checklist documental com ordem de verificacao.",
        "Anotar quais passivos podem continuar mesmo apos a arrematacao.",
      ],
      summary: [
        "Documento ruim destrava problema, nao lucro.",
        "Matriz de risco documental evita autoengano.",
        "Sem diligencia forte, a precificacao sai torta.",
      ],
      caseStudy: {
        scenario:
          "Voce recebeu a matricula, indicios de debito condominial e informacao de ocupacao indefinida para um imovel aparentemente bom.",
        deliverable: "Classificar o risco documental em verde, amarelo ou vermelho com justificativa.",
        checkpoints: [
          "Mostrar o que le primeiro na matricula.",
          "Separar passivo administravel de passivo critico.",
          "Definir se o caso merece seguir para conta financeira.",
        ],
      },
      absorptionTest: {
        prompt: "Se um parceiro te entregar a matricula hoje, voce sabe o que procurar nos primeiros minutos?",
        evidence: [
          "Explicar como identificar historico, onus e alertas.",
          "Citar 3 elementos que mudam a decisao de compra.",
          "Fechar o quiz com 70+ e usar o checklist em pelo menos 1 caso.",
        ],
        success: "Absorveu bem quando seu olhar documental fica mais sistemico do que intuitivo.",
      },
    }),
    5: buildStudyModule({
      lesson:
        "Agora a matematica assume o comando. O trabalho da semana e transformar oportunidade em conta real: custo total, reserva de risco, cenario conservador e teto de lance.",
      requiredMaterials: [
        "Preencher uma planilha de viabilidade com todos os custos visiveis.",
        "Rodar cenario conservador, base e otimista.",
        "Definir sua regra de stop para oportunidades que parecem boas demais.",
      ],
      summary: [
        "Lucro nasce na compra e sobrevive no controle de risco.",
        "Custo escondido costuma morar fora do lance.",
        "Premissa conservadora protege mais do que animacao com lucro bruto.",
      ],
      caseStudy: {
        scenario:
          "Um imovel parece entregar boa margem, mas ainda nao entrou na conta o custo de ocupacao, regularizacao e tempo parado.",
        deliverable: "Calcular um lance maximo ajustado e mostrar se a operacao continua viva.",
        checkpoints: [
          "Somar custo total real sem esconder nada.",
          "Criar uma reserva de risco coerente com o caso.",
          "Dizer qual numero passa a ser seu teto de decisao.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue defender um lance maximo com numero e criterio, em vez de feeling?",
        evidence: [
          "Explicar de onde vem o teto de lance.",
          "Mostrar a diferenca entre lucro bruto e margem segura.",
          "Fechar o quiz com 70+ e salvar 1 analise completa na planilha.",
        ],
        success: "Absorveu bem quando a planilha manda mais do que a empolgacao.",
      },
    }),
    6: buildStudyModule({
      lesson:
        "A semana 6 treina comportamento operacional. O investidor precisa entrar em um leilao com documento pronto, teto decidido e roteiro claro para nao comprar sob adrenalina.",
      requiredMaterials: [
        "Montar um checklist pre-leilao com cadastro, documentos e limite de lance.",
        "Simular 3 cenarios de disputa com gatilhos de parar.",
        "Escrever um roteiro de decisao para usar no dia do leilao.",
      ],
      summary: [
        "Pressao sem protocolo vira overbidding.",
        "Documento e limite precisam nascer antes da disputa.",
        "Disciplina operacional protege capital e serenidade.",
      ],
      caseStudy: {
        scenario:
          "No minuto final de um leilao, outro participante sobe os lances acima do que voce esperava e o relogio comeca a apertar.",
        deliverable: "Definir quando insistir, quando pausar e quando sair sem arrependimento.",
        checkpoints: [
          "Mostrar seu teto antes do calor do momento.",
          "Descrever o que muda se o lance ultrapassar a margem segura.",
          "Explicar qual decisao protege melhor o caixa.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue entrar em um leilao com um plano que continue valido mesmo sob pressao?",
        evidence: [
          "Apresentar um protocolo antes, durante e depois do lance.",
          "Citar gatilhos claros de parada.",
          "Fechar o quiz com 70+ e revisar o checklist no dia anterior.",
        ],
        success: "Absorveu bem quando a emocao para de reescrever sua estrategia no meio do jogo.",
      },
    }),
    7: buildStudyModule({
      lesson:
        "Arrematar nao encerra o trabalho. Agora voce precisa pensar em pagamento, registro, posse, desocupacao e friccao operacional como parte do mesmo negocio.",
      requiredMaterials: [
        "Criar um checklist de fechamento com cartorio, ITBI e documentos.",
        "Desenhar um cronograma realista de posse e desocupacao.",
        "Separar quais parceiros juridicos e operacionais precisariam entrar no caso.",
      ],
      summary: [
        "Lucro pode morrer depois do lance.",
        "Posse e registro mexem em prazo, custo e venda.",
        "Planejamento pos-arrematacao reduz atrito e surpresa.",
      ],
      caseStudy: {
        scenario:
          "Voce arrematou um imovel, mas o prazo de posse, o registro e a situacao de ocupacao ainda carregam incerteza.",
        deliverable: "Montar um plano de 30 dias para sair do papel e colocar o ativo em rota de execucao.",
        checkpoints: [
          "Listar etapas obrigatorias logo apos a arrematacao.",
          "Separar custo certo, custo provavel e custo contingente.",
          "Definir qual risco precisa de resposta primeiro.",
        ],
      },
      absorptionTest: {
        prompt: "Voce sabe explicar o que precisa acontecer entre arrematar e realmente controlar o ativo?",
        evidence: [
          "Narrar pagamento, registro, posse e desocupacao em ordem logica.",
          "Citar 3 pontos que podem atrasar ou encarecer a operacao.",
          "Fechar o quiz com 70+ e montar um cronograma simples de fechamento.",
        ],
        success: "Absorveu bem quando a etapa pos-lance deixa de ser um borrado e vira processo claro.",
      },
    }),
    8: buildStudyModule({
      lesson:
        "Fechamento de temporada. A proposta agora e juntar leitura, diligencia, conta e criterio em um metodo completo para analisar oportunidades com padrao repetivel.",
      requiredMaterials: [
        "Escolher 10 imoveis e aplicar o mesmo metodo de analise em todos.",
        "Criar um score comparavel entre risco, margem e execucao.",
        "Montar um relatorio final com tese de compra ou descarte.",
      ],
      summary: [
        "Metodo forte permite repetir acerto e reconhecer erro.",
        "Boa decisao combina risco, retorno e capacidade de executar.",
        "O jogo termina quando voce consegue justificar escolhas com clareza.",
      ],
      caseStudy: {
        scenario:
          "Voce precisa defender, diante do mentor, quais 2 oportunidades merecem capital e quais devem ser descartadas sem apego.",
        deliverable: "Apresentar um ranking das 10 analises com tese curta para cada decisao.",
        checkpoints: [
          "Mostrar criterio unico aplicado nos 10 casos.",
          "Destacar as 2 melhores oportunidades com numero e risco.",
          "Explicar por que os descartes tambem foram boas decisoes.",
        ],
      },
      absorptionTest: {
        prompt: "Voce ja consegue pensar como investidor e nao so como curioso de oportunidade?",
        evidence: [
          "Defender compra ou descarte com criterio objetivo.",
          "Apresentar comparacao entre pelo menos 3 imoveis da banca final.",
          "Fechar o quiz com 70+ e concluir o relatorio final.",
        ],
        success: "Absorveu bem quando sua decisao fica reproduzivel e defendivel sem depender de intuicao solta.",
      },
    }),
  },
  house_flipping: {
    1: buildStudyModule({
      lesson:
        "A abertura do flip e entender o negocio como operacao de giro: compra correta, reforma que vende e saida em prazo curto com margem controlada.",
      requiredMaterials: [
        "Separar flip de renda passiva em um quadro simples de comparacao.",
        "Escolher 2 bairros alvo e definir o comprador final de cada um.",
        "Criar um criterio minimo de margem e prazo aceitavel.",
      ],
      summary: [
        "Flip nao e aluguel com pressa.",
        "Prazo influencia tanto quanto preco.",
        "Produto precisa ser pensado para venda, nao para gosto pessoal.",
      ],
      caseStudy: {
        scenario:
          "Caso real do Andre: um apartamento barato parecia perfeito para revenda, mas a planta exigia obra em cozinha e banheiro, o condominio era alto e os anuncios comparaveis mostravam liquidez lenta naquele predio.",
        deliverable: "Apresentar uma tese curta dizendo se o ativo serve para flip ou se deve ser descartado apesar do preco de entrada.",
        checkpoints: [
          "Definir quem compra o produto final.",
          "Mostrar por que tempo parado derruba lucro.",
          "Explicar como compra, reforma, condominio, prazo e revenda formam uma unica conta.",
          "Definir qual informacao faltante precisa ser validada antes de fazer proposta.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue descrever o flip em uma frase que una compra, reforma e revenda?",
        evidence: [
          "Explicar a diferenca entre giro de capital e renda mensal.",
          "Citar 3 variaveis que definem um bom flip.",
          "Fechar o quiz com 70+ e registrar sua tese de bairro.",
        ],
        success: "Absorveu bem quando para de ver flip como aventura e passa a ver como sistema de giro com margem.",
      },
    }),
    2: buildStudyModule({
      lesson:
        "Nesta semana o mercado local vira mapa. O objetivo e medir demanda real, velocidade de venda e precificacao por microregiao para parar de decidir por impressao.",
      requiredMaterials: [
        "Levantar pelo menos 20 comparaveis de venda ou anuncio validos.",
        "Separar comparavel bom de comparavel ruim com criterio.",
        "Criar um score de liquidez por rua, predio ou microbolsao.",
      ],
      summary: [
        "Microregiao muda tudo no flip.",
        "Anuncio nao e venda, mas indica disputa e posicionamento.",
        "Liquidez baixa aumenta risco de caixa.",
      ],
      caseStudy: {
        scenario:
          "Dois apartamentos parecidos parecem equivalentes no mesmo bairro, mas uma rua vende muito mais rapido que a outra.",
        deliverable: "Explicar qual local merece prioridade e qual deve sair do radar.",
        checkpoints: [
          "Comparar m2 anunciado e m2 vendido quando houver dado.",
          "Ler tempo medio de venda como sinal de risco.",
          "Conectar liquidez ao preco de entrada do negocio.",
        ],
      },
      absorptionTest: {
        prompt: "Voce ja consegue defender um bairro com base em dado e nao so em percepcao?",
        evidence: [
          "Apresentar 1 tabela simples com comparaveis.",
          "Explicar por que uma microregiao vale mais atencao que outra.",
          "Fechar o quiz com 70+ e salvar um score de liquidez.",
        ],
        success: "Absorveu bem quando mercado local vira criterio pratico e nao conversa vaga.",
      },
    }),
    3: buildStudyModule({
      lesson:
        "Aquisicao boa protege margem. Seu foco agora e aprender a transformar preco de saida esperado em preco teto de compra, com argumentos de negociacao e coragem para desistir do negocio ruim.",
      requiredMaterials: [
        "Simular 5 propostas de compra com justificativa numerica.",
        "Registrar os principais gatilhos de desconto que aparecem no mercado local.",
        "Criar uma lista de sinais que dizem para voce sair da mesa.",
      ],
      summary: [
        "Lucro do flip comeca na compra.",
        "Negociacao boa usa dado, nao teatro.",
        "Desistir cedo pode ser sinal de maturidade, nao de medo.",
      ],
      caseStudy: {
        scenario:
          "Um vendedor pede um valor que nao fecha a conta do flip, mas o imovel parece ter potencial visual e boa localizacao.",
        deliverable: "Preparar uma contraproposta com numero, argumento e limite claro.",
        checkpoints: [
          "Calcular o preco teto pela saida esperada.",
          "Mostrar onde a margem quebra se voce ceder demais.",
          "Definir o ponto exato de levantar da mesa.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue negociar olhando para margem futura e nao para empolgacao com o ativo?",
        evidence: [
          "Apresentar o preco teto com logica clara.",
          "Justificar desconto com comparaveis e obra prevista.",
          "Fechar o quiz com 70+ e salvar 1 simulacao de proposta.",
        ],
        success: "Absorveu bem quando a aquisicao vira calculo estrategico e nao tentativa de convencimento emocional.",
      },
    }),
    4: buildStudyModule({
      lesson:
        "A semana 4 transforma reforma em produto. O investidor precisa decidir onde gastar, onde simplificar e como controlar prazo e custo sem perder apelo de venda.",
      requiredMaterials: [
        "Quebrar a reforma em pacotes de servico com custo estimado.",
        "Comparar 3 orcamentos de fornecedor para os itens principais.",
        "Criar um cronograma semanal com marcos de obra e contingencia.",
      ],
      summary: [
        "Boa obra vende melhor porque parece pensada, nao cara.",
        "Contingencia nao e luxo, e defesa.",
        "O comprador final deve guiar acabamento e priorizacao.",
      ],
      caseStudy: {
        scenario:
          "Voce tem budget limitado para obra e precisa escolher o que realmente muda a percepcao de valor do comprador.",
        deliverable: "Montar um plano de reforma enxuta com impacto visual e custo controlado.",
        checkpoints: [
          "Separar o que valoriza venda do que e vaidade.",
          "Reservar margem para imprevistos.",
          "Definir quais marcos precisam ser medidos toda semana.",
        ],
      },
      absorptionTest: {
        prompt: "Voce ja consegue olhar uma obra pensando em retorno e nao em capricho pessoal?",
        evidence: [
          "Explicar 3 itens que mais movem percepcao de valor.",
          "Mostrar uma contingencia coerente no budget.",
          "Fechar o quiz com 70+ e salvar um cronograma basico de obra.",
        ],
        success: "Absorveu bem quando sua reforma fica funcional, vendavel e financeiramente sob controle.",
      },
    }),
    5: buildStudyModule({
      lesson:
        "Agora voce protege o projeto contra desvio de caixa, surpresa juridica e atraso. Gestao de risco e caixa e o que impede um flip promissor de virar operacao fragil.",
      requiredMaterials: [
        "Criar um painel semanal de custo previsto vs custo real.",
        "Definir folga minima de caixa para suportar atraso ou retrabalho.",
        "Montar uma matriz simples de risco com impacto e resposta.",
      ],
      summary: [
        "Sem caixa, ate boa operacao perde folego.",
        "Risco precisa ser visto cedo para ser corrigido barato.",
        "Governanca semanal reduz surpresa e protege margem.",
      ],
      caseStudy: {
        scenario:
          "A obra atrasou, um custo nao previsto apareceu e a data de venda comeca a escorregar.",
        deliverable: "Montar um plano de correcao de rota antes do projeto perder controle.",
        checkpoints: [
          "Separar desvio de custo, desvio de prazo e risco legal.",
          "Definir qual ajuste faz mais sentido agora.",
          "Mostrar o limite maximo de estourar budget sem destruir a operacao.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue enxergar o flip como projeto que precisa de governanca, e nao so de energia?",
        evidence: [
          "Apresentar um painel simples de variacao de custos.",
          "Explicar como a folga de caixa protege o negocio.",
          "Fechar o quiz com 70+ e salvar uma matriz de risco minima.",
        ],
        success: "Absorveu bem quando os desvios aparecem cedo no seu painel e nao tarde no seu prejuizo.",
      },
    }),
    6: buildStudyModule({
      lesson:
        "Marketing e venda tratam o imovel como produto final. O objetivo e posicionar bem, precificar com inteligencia e acelerar a saida sem queimar margem desnecessariamente.",
      requiredMaterials: [
        "Criar um kit comercial com narrativa, pontos fortes e publico alvo.",
        "Definir estrategia de fotos, anuncio e canais de distribuicao.",
        "Planejar gatilhos objetivos para ajuste de preco se a venda travar.",
      ],
      summary: [
        "Produto bem posicionado vende mais rapido.",
        "Preco de entrada errado trava caixa.",
        "Narrativa comercial boa ajuda o comprador a visualizar a decisao.",
      ],
      caseStudy: {
        scenario:
          "O imovel ficou pronto, mas a primeira semana de anuncio nao gerou visitas na intensidade esperada.",
        deliverable: "Rever posicao comercial sem entrar em desconto impulsivo.",
        checkpoints: [
          "Avaliar se o problema esta em preco, narrativa ou canal.",
          "Definir uma faixa de negociacao coerente.",
          "Escolher qual ajuste fazer primeiro e por que.",
        ],
      },
      absorptionTest: {
        prompt: "Voce sabe vender a historia do produto sem sair destruindo preco cedo demais?",
        evidence: [
          "Explicar o publico alvo e os gatilhos da narrativa comercial.",
          "Mostrar uma estrategia de ajuste de preco baseada em dados.",
          "Fechar o quiz com 70+ e montar um kit comercial enxuto.",
        ],
        success: "Absorveu bem quando seu marketing vira ferramenta de velocidade com criterio, nao ansiedade de venda.",
      },
    }),
    7: buildStudyModule({
      lesson:
        "A semana 7 ensina a fechar. O jogo agora e negociar bem, preservar margem, revisar documentos e atravessar o fechamento com seguranca juridica e financeira.",
      requiredMaterials: [
        "Simular 3 cenarios de contraproposta com impacto em margem liquida.",
        "Usar um checklist documental de fechamento.",
        "Definir um limite minimo de margem que nao sera rompido.",
      ],
      summary: [
        "Fechar bem e diferente de vender logo.",
        "Documentacao mal revisada pode corroer o resultado final.",
        "Concessao sem criterio parece velocidade, mas vira erosao de margem.",
      ],
      caseStudy: {
        scenario:
          "O comprador gostou do imovel, mas comeca a pedir desconto, prazo e pequenas concessoes que parecem inocentes quando vistas separadamente.",
        deliverable: "Montar uma estrategia de resposta que preserve caixa e aumente chance de fechamento.",
        checkpoints: [
          "Calcular o impacto real das concessoes.",
          "Separar o que acelera de verdade do que so reduz margem.",
          "Definir qual contraproposta ainda faz sentido.",
        ],
      },
      absorptionTest: {
        prompt: "Voce consegue negociar olhando para resultado liquido e nao so para fechar de qualquer jeito?",
        evidence: [
          "Apresentar seu limite minimo de margem.",
          "Explicar 3 itens do checklist documental de fechamento.",
          "Fechar o quiz com 70+ e salvar 1 simulacao de contraproposta.",
        ],
        success: "Absorveu bem quando a pressa para vender deixa de mandar no acordo.",
      },
    }),
    8: buildStudyModule({
      lesson:
        "Escala nasce da repeticao consciente. O objetivo final e comparar planejado vs realizado, registrar licoes e transformar a experiencia em playbook para o proximo ciclo.",
      requiredMaterials: [
        "Fechar uma retrospectiva do projeto com acertos, erros e gargalos.",
        "Comparar resultado real vs planejamento inicial.",
        "Criar um playbook curto para a proxima operacao.",
      ],
      summary: [
        "Sem retrospectiva, o erro volta com roupa nova.",
        "Escala depende de processo, indicador e rotina.",
        "Playbook bom reduz improviso e aumenta previsibilidade.",
      ],
      caseStudy: {
        scenario:
          "Voce terminou um flip com alguns desvios de prazo e custo e agora precisa decidir se o modelo pode ser repetido.",
        deliverable: "Montar um playbook com o que repetir, o que evitar e quais indicadores vigiar desde o proximo dia 1.",
        checkpoints: [
          "Comparar o plano inicial com o resultado final.",
          "Destacar os 3 maiores aprendizados do ciclo.",
          "Definir quais indicadores entram no proximo projeto.",
        ],
      },
      absorptionTest: {
        prompt: "Voce ja consegue transformar experiencia em sistema de repeticao?",
        evidence: [
          "Mostrar 1 retrospectiva com numero e aprendizado.",
          "Explicar o que entra no seu proximo playbook.",
          "Fechar o quiz com 70+ e organizar o funil da proxima rodada.",
        ],
        success: "Absorveu bem quando cada operacao passa a alimentar um metodo mais forte para a seguinte.",
      },
    }),
  },
};

function withStudyContent(trackId, weeks) {
  return weeks.map((week) => {
    const baseStudy = STUDY_CONTENT[trackId]?.[week.week] || EMPTY_STUDY_MODULE;
    const study = buildSemana1StudyModule(trackId, week.week, baseStudy);
    const configuredQuiz = buildSemana1Quiz(trackId, week.week);
    const quizMeta = getSemana1QuizMeta(trackId, week.week);

    return {
      ...week,
      ...(configuredQuiz?.length ? { quiz: configuredQuiz } : {}),
      ...(quizMeta ? { quizMeta } : {}),
      study: {
        ...study,
        resources: buildStudyResources(trackId, week.week, week),
      },
    };
  });
}

export const TRACKS = {
  leilao: {
    id: "leilao",
    title: "Leilao de Imoveis",
    kicker: "Trilha 1",
    weeks: withStudyContent("leilao", [
      {
        week: 1,
        title: "Fundamentos e modalidades",
        focus:
          "Entender diferencas entre judicial, extrajudicial e venda direta, com fluxo ponta a ponta.",
        shouldMaster: [
          "Identificar modalidade em 30 segundos ao ler o edital",
          "Explicar os principais riscos para cada modalidade",
          "Saber a jornada completa do lance ate a posse",
        ],
        nextSteps: [
          "Ler 3 editais de tipos diferentes",
          "Montar um mapa mental das etapas",
          "Registrar duvidas juridicas em um caderno unico",
        ],
        quiz: [
          {
            question: "No leilao judicial, qual lei processual e a base principal?",
            options: ["CPC", "CLT", "CDC", "Lei das S.A."],
            answer: 0,
          },
          {
            question: "Qual modalidade costuma envolver alienacao fiduciaria?",
            options: ["Extrajudicial", "Judicial penal", "Usucapiao", "Inventario"],
            answer: 0,
          },
          {
            question: "Antes do lance, a prioridade e:",
            options: [
              "Comprar rapido para nao perder",
              "Diligencia e leitura do edital",
              "Pagar sinal antecipado ao corretor",
              "Publicar anuncio de revenda",
            ],
            answer: 1,
          },
        ],
      },
      {
        week: 2,
        title: "Leilao judicial na pratica",
        focus: "Dominar CPC arts. 879 a 903 para operar com seguranca.",
        shouldMaster: [
          "Compreender preco vil e suas implicacoes",
          "Saber impedimentos de participacao",
          "Ler consequencias da arrematacao e remicao",
        ],
        nextSteps: [
          "Anotar 5 artigos criticos do CPC",
          "Resolver 2 casos de preco vil",
          "Criar checklist juridico de lance judicial",
        ],
        quiz: [
          {
            question: "Preco vil e avaliado, em regra, com base no que o juizo fixar no edital.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Quem deve conferir impedimentos de participacao?",
            options: ["Apenas o leiloeiro", "Apenas o advogado", "O investidor"],
            answer: 2,
          },
          {
            question: "Arrematacao exige foco em:",
            options: [
              "Somente no valor do lance",
              "Fluxo processual e cumprimento das condicoes",
              "Somente na localizacao do bairro",
            ],
            answer: 1,
          },
        ],
      },
      {
        week: 3,
        title: "Leilao extrajudicial",
        focus: "Aplicar Lei 9.514 com clareza em consolidacao, prazos e leiloes.",
        shouldMaster: [
          "Entender consolidacao da propriedade",
          "Diferenciar 1o e 2o leilao",
          "Reconhecer riscos de ocupacao e debitos",
        ],
        nextSteps: [
          "Comparar 2 editais de bancos diferentes",
          "Montar timeline do procedimento",
          "Registrar alertas de risco em modelo padrao",
        ],
        quiz: [
          {
            question: "No extrajudicial, o edital e detalhe central para a decisao de lance.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "A consolidacao ocorre no cartorio e muda o status do bem.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "O que nao pode ser ignorado?",
            options: [
              "Debitos e ocupacao",
              "Cor da fachada",
              "Quantidade de vizinhos",
            ],
            answer: 0,
          },
        ],
      },
      {
        week: 4,
        title: "Diligencia documental",
        focus: "Validar matricula, onus, debitos e condicoes de posse.",
        shouldMaster: [
          "Interpretar matricula sem confundir anotacoes",
          "Levantar passivos que sobrevivem a arrematacao",
          "Classificar risco documental por nota",
        ],
        nextSteps: [
          "Treinar leitura de 5 matriculas reais",
          "Preencher checklist completo em 3 imoveis",
          "Criar padrao de parecer comprar ou descartar",
        ],
        quiz: [
          {
            question: "Qual documento e chave para entender historico do imovel?",
            options: ["Matrícula", "Conta de luz", "Comprovante de internet"],
            answer: 0,
          },
          {
            question: "Debito de condominio deve ser verificado antes do lance?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Diligencia forte significa:",
            options: [
              "Reduzir risco e erro de precificacao",
              "Comprar sem advogado",
              "Ignorar ocupacao",
            ],
            answer: 0,
          },
        ],
      },
      {
        week: 5,
        title: "Viabilidade financeira",
        focus: "Definir lance maximo ajustado e margem de seguranca.",
        shouldMaster: [
          "Calcular custo total sem autoengano",
          "Aplicar reserva de risco na tomada de decisao",
          "Trabalhar com cenario conservador de revenda",
        ],
        nextSteps: [
          "Analisar 10 oportunidades com planilha",
          "Comparar cenario otimista vs conservador",
          "Definir regras pessoais de stop",
        ],
        quiz: [
          {
            question: "Lance maximo ajustado considera reserva de risco?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "ROI deve ser medido sobre custo total real.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Qual acao melhora a seguranca da operacao?",
            options: [
              "Usar premissas conservadoras",
              "Apostar em valorizacao garantida",
              "Remover custos de desocupacao",
            ],
            answer: 0,
          },
        ],
      },
      {
        week: 6,
        title: "Execucao de leilao",
        focus: "Operar cadastro, habilitacao, estrategia de lance e disciplina.",
        shouldMaster: [
          "Preparar documentos e limites de lance",
          "Evitar overbidding sob pressao",
          "Seguir protocolo antes, durante e depois",
        ],
        nextSteps: [
          "Simular lances em 3 leiloes ativos",
          "Definir script de decisao em tempo real",
          "Revisar checklist pre-leilao no dia anterior",
        ],
        quiz: [
          {
            question: "Disciplina de teto de lance protege o capital?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "A pressao do momento justifica romper o plano?",
            options: ["Sim", "Nao"],
            answer: 1,
          },
          {
            question: "O protocolo ideal inclui:",
            options: ["Checklist e limites", "Improviso total", "Zero preparacao"],
            answer: 0,
          },
        ],
      },
      {
        week: 7,
        title: "Pos-arrematacao",
        focus: "Conduzir pagamento, registro, posse e reducao de atritos.",
        shouldMaster: [
          "Listar documentos de fechamento",
          "Planejar cronograma de posse",
          "Antecipar custo e prazo de desocupacao",
        ],
        nextSteps: [
          "Criar checklist de cartorio e ITBI",
          "Mapear parceiro juridico para posse",
          "Definir plano de reforma por faixa de budget",
        ],
        quiz: [
          {
            question: "A etapa de registro pode impactar prazo de venda?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Desocupacao deve ser prevista no custo total?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Posse sem planejamento tende a:",
            options: ["Reduzir risco", "Aumentar incerteza", "Eliminar despesas"],
            answer: 1,
          },
        ],
      },
      {
        week: 8,
        title: "Projeto final",
        focus: "Fechar ciclo com analise de 10 imoveis e decisao fundamentada.",
        shouldMaster: [
          "Defender tese de compra ou descarte com dados",
          "Priorizar oportunidades de melhor score",
          "Manter metodo reproduzivel para novas operacoes",
        ],
        nextSteps: [
          "Apresentar relatorio final das 10 analises",
          "Selecionar 2 oportunidades A",
          "Definir meta operacional para os proximos 60 dias",
        ],
        quiz: [
          {
            question: "Projeto final sem justificativa numerica esta incompleto.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "A prioridade deve considerar risco e retorno.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Depois da trilha, o ideal e:",
            options: [
              "Continuar com processo padronizado",
              "Parar de registrar decisoes",
              "Comprar por intuicao",
            ],
            answer: 0,
          },
        ],
      },
    ]),
  },
  house_flipping: {
    id: "house_flipping",
    title: "House Flipping",
    kicker: "Trilha 2",
    weeks: withStudyContent("house_flipping", [
      {
        week: 1,
        title: "Modelo de negocio",
        focus: "Entender a logica compra, reforma e revenda com prazo curto.",
        shouldMaster: [
          "Diferenciar flip de renda passiva",
          "Definir tese de bairro e tipologia",
          "Saber o papel do giro de capital",
        ],
        nextSteps: [
          "Escolher 2 bairros alvo",
          "Mapear ticket medio de revenda",
          "Criar criterio minimo de margem",
        ],
        quiz: [
          {
            question: "No flip, prazo impacta lucro final?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Flip depende apenas da compra barata.",
            options: ["Verdadeiro", "Falso"],
            answer: 1,
          },
          {
            question: "Qual objetivo central?",
            options: ["Giro com margem controlada", "Renda mensal imediata", "Aposentadoria automatica"],
            answer: 0,
          },
        ],
      },
      {
        week: 2,
        title: "Pesquisa de mercado local",
        focus: "Medir demanda, liquidez e precificacao por microregiao.",
        shouldMaster: [
          "Comparar m2 vendido vs anunciado",
          "Ler tempo medio de venda",
          "Entender perfil de comprador final",
        ],
        nextSteps: [
          "Levantar 20 comparaveis reais",
          "Separar comparavel bom de comparavel ruim",
          "Criar score de liquidez por rua",
        ],
        quiz: [
          {
            question: "Anuncio sem transacao fechada pode distorcer analise?",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Liquidez baixa aumenta risco de caixa.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Microregiao importa para flip?",
            options: ["Muito", "Pouco", "Nada"],
            answer: 0,
          },
        ],
      },
      {
        week: 3,
        title: "Aquisicao com desconto",
        focus: "Negociar entrada correta e proteger margem na compra.",
        shouldMaster: [
          "Calcular preco teto pela saida esperada",
          "Aplicar gatilhos de negociacao",
          "Saber quando desistir de um negocio",
        ],
        nextSteps: [
          "Simular 5 propostas de compra",
          "Treinar justificativa de desconto",
          "Registrar motivos de descarte",
        ],
        quiz: [
          {
            question: "Preco de compra define boa parte do lucro final.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Desistir cedo de negocio ruim e sinal de fraqueza.",
            options: ["Verdadeiro", "Falso"],
            answer: 1,
          },
          {
            question: "Negociacao deve usar:",
            options: ["Dados e comparaveis", "Apenas opiniao", "Pressa"],
            answer: 0,
          },
        ],
      },
      {
        week: 4,
        title: "Orcamento e obra",
        focus: "Montar reforma enxuta com impacto visual e controle de custo.",
        shouldMaster: [
          "Priorizar itens que valorizam venda",
          "Criar margem de contingencia de obra",
          "Definir cronograma com marcos semanais",
        ],
        nextSteps: [
          "Quebrar reforma por pacotes de servico",
          "Comparar 3 orcamentos de fornecedor",
          "Criar plano de controle fisico-financeiro",
        ],
        quiz: [
          {
            question: "Contingencia de obra e opcional em flip.",
            options: ["Verdadeiro", "Falso"],
            answer: 1,
          },
          {
            question: "Reforma deve mirar comprador final, nao gosto pessoal.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Cronograma sem marcos gera:",
            options: ["Mais controle", "Atrasos e retrabalho", "Reducao de risco"],
            answer: 1,
          },
        ],
      },
      {
        week: 5,
        title: "Gestao de risco e caixa",
        focus: "Proteger capital com governanca de prazo, custo e risco legal.",
        shouldMaster: [
          "Monitorar desvio de budget em tempo real",
          "Planejar folga de caixa",
          "Mapear risco documental e fiscal",
        ],
        nextSteps: [
          "Criar painel semanal de variacao de custos",
          "Definir limite maximo de estourar budget",
          "Padronizar matriz de risco",
        ],
        quiz: [
          {
            question: "Sem folga de caixa, o projeto fica fragil.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Risco legal deve ser monitorado so no final.",
            options: ["Verdadeiro", "Falso"],
            answer: 1,
          },
          {
            question: "Controle semanal serve para:",
            options: ["Corrigir rota cedo", "Apenas gerar relatorio bonito", "Ignorar desvios"],
            answer: 0,
          },
        ],
      },
      {
        week: 6,
        title: "Marketing e venda",
        focus: "Posicionar produto, acelerar oferta e reduzir tempo em carteira.",
        shouldMaster: [
          "Montar narrativa comercial do imovel",
          "Definir preco de entrada e faixa de negociacao",
          "Estruturar funil com corretores e canais",
        ],
        nextSteps: [
          "Criar kit comercial de venda",
          "Definir estrategia de fotos e anuncio",
          "Planejar gatilhos de ajuste de preco",
        ],
        quiz: [
          {
            question: "Precificacao inicial errada pode travar a venda.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Narrativa comercial ajuda na conversao.",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Ajuste de preco deve seguir dados de mercado.",
            options: ["Sim", "Nao"],
            answer: 0,
          },
        ],
      },
      {
        week: 7,
        title: "Negociacao e fechamento",
        focus: "Concluir venda com seguranca juridica e financeira.",
        shouldMaster: [
          "Estruturar contraproposta com criterio",
          "Conferir documentacao para fechamento",
          "Evitar concessoes que destruam margem",
        ],
        nextSteps: [
          "Simular 3 cenarios de contraproposta",
          "Usar checklist de fechamento",
          "Definir limite minimo de margem liquida",
        ],
        quiz: [
          {
            question: "Fechamento exige checklist documental.",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Aceitar qualquer desconto acelera e melhora resultado.",
            options: ["Verdadeiro", "Falso"],
            answer: 1,
          },
          {
            question: "Negociacao boa preserva:",
            options: ["Margem e velocidade", "Somente velocidade", "Somente ego"],
            answer: 0,
          },
        ],
      },
      {
        week: 8,
        title: "Escala e repeticao",
        focus: "Transformar aprendizado em processo escalavel e comparavel.",
        shouldMaster: [
          "Comparar resultado real vs planejado",
          "Documentar licoes por etapa",
          "Criar playbook para proximo ciclo",
        ],
        nextSteps: [
          "Fechar retrospectiva do projeto",
          "Definir meta para proximo trimestre",
          "Organizar funil de novas oportunidades",
        ],
        quiz: [
          {
            question: "Sem retrospectiva, repetir erro fica mais provavel.",
            options: ["Verdadeiro", "Falso"],
            answer: 0,
          },
          {
            question: "Escala depende de processo e indicador.",
            options: ["Sim", "Nao"],
            answer: 0,
          },
          {
            question: "Playbook bom melhora previsibilidade.",
            options: ["Sim", "Nao"],
            answer: 0,
          },
        ],
      },
    ]),
  },
};

export function getTrackWeeks(trackId) {
  return TRACKS[trackId]?.weeks ?? [];
}

export function getTrackWeek(trackId, weekNumber) {
  return TRACKS[trackId]?.weeks.find((week) => week.week === Number(weekNumber)) || null;
}

export const WEEK_PREVIEWS = {
  1: "Seu primeiro passo na arena: entender o terreno antes do primeiro lance.",
  2: "A arena comeca a apertar: leitura juridica sob pressao e decisao com criterio.",
  3: "Hora de encarar risco real, ocupacao e debitos sem perder margem.",
  4: "A semana da lupa: documento por documento, sem autoengano.",
  5: "A matematica fica mais seria: o que parece bom pode nao sobreviver ao caixa.",
  6: "Disciplina contra impulso: a arena testa limite, cadencia e nervos.",
  7: "Fechar nao e o fim: posse, registro e atrito definem o lucro real.",
  8: "A banca final: defender compra ou descarte como investidor de verdade.",
};

export const COLLECTIVE_MISSIONS = {
  1: {
    title: "Aquecimento da Arena",
    xpMeta: 260,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  2: {
    title: "Leitura Sem Erro",
    xpMeta: 320,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  3: {
    title: "Risco Sob Controle",
    xpMeta: 360,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  4: {
    title: "Semana da Diligencia",
    xpMeta: 420,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  5: {
    title: "Caixa Blindado",
    xpMeta: 460,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  6: {
    title: "Execucao Sem Panic Buy",
    xpMeta: 500,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  7: {
    title: "Posse com Metodo",
    xpMeta: 540,
    reward: "+20 XP para todos + badge semanal da turma",
  },
  8: {
    title: "Fechamento da Temporada",
    xpMeta: 600,
    reward: "+20 XP para todos + badge semanal da turma",
  },
};
