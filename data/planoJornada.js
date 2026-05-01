// Plano macro editavel da temporada.
// Ajuste datas, objetivos e entregas aqui sem mexer na logica da app.

export const PLANO_JORNADA = [
  {
    semana: 1,
    periodo: "04/05 a 10/05",
    titulo: "Fundamentos e modalidades",
    tema: "Entender o terreno antes do primeiro lance",
    objetivo:
      "Separar leilao judicial, extrajudicial, venda direta e house flipping como modelos diferentes de decisao.",
    trilha_leilao: "Modalidades, edital, forma de pagamento, ocupacao e caminho ate a posse.",
    trilha_house_flipping: "Modelo de negocio, compra com margem, reforma enxuta e saida planejada.",
    atividades: [
      "Assistir ao video da casa 03 nas duas trilhas.",
      "Abrir o PDF da casa 04 e marcar os conceitos que mudam a decisao.",
      "Resolver o caso real da casa 05 com uma justificativa curta.",
      "Fechar o quiz da casa 08 com pelo menos 70%.",
    ],
    entrega: "Mapa simples comparando modalidade, risco, prazo, pagamento e criterio de descarte.",
    criterio_absorcao:
      "Consegue explicar por que desconto bruto nao decide sozinho e qual risco vem junto de cada oportunidade.",
    foco_mentor: "Garantir vitoria rapida, reduzir ansiedade inicial e cobrar uma decisao simples por escrito.",
  },
  {
    semana: 2,
    periodo: "11/05 a 17/05",
    titulo: "Leitura sem erro",
    tema: "Rito judicial e mercado local",
    objetivo:
      "Ler regras de participacao com calma e conectar valor de compra com liquidez do bairro.",
    trilha_leilao: "Leilao judicial, CPC, preco vil, prazos, impedimentos e cumprimento das condicoes.",
    trilha_house_flipping: "Pesquisa de mercado local, comparaveis, liquidez e publico comprador.",
    atividades: [
      "Ler um edital judicial completo.",
      "Montar checklist de participacao antes do lance.",
      "Selecionar 3 comparaveis reais no mesmo bairro.",
      "Registrar uma primeira regra de descarte.",
    ],
    entrega: "Checklist de edital + quadro de comparaveis do bairro.",
    criterio_absorcao:
      "Consegue dizer se uma oportunidade merece seguir sem depender de empolgacao com o desconto.",
    foco_mentor: "Conferir se a turma esta lendo condicoes antes de falar em lance.",
  },
  {
    semana: 3,
    periodo: "18/05 a 24/05",
    titulo: "Risco sob controle",
    tema: "Extrajudicial, desconto e riscos reais",
    objetivo:
      "Transformar ocupacao, debitos, banco, prazo e desconto em uma matriz objetiva de risco.",
    trilha_leilao: "Leilao extrajudicial, Lei 9.514, consolidacao, 1o e 2o leilao.",
    trilha_house_flipping: "Aquisicao com desconto, margem de entrada e tese de compra.",
    atividades: [
      "Comparar dois editais de bancos diferentes.",
      "Criar uma timeline do extrajudicial.",
      "Simular desconto minimo aceitavel para compra.",
      "Separar risco administravel de risco eliminatorio.",
    ],
    entrega: "Matriz de risco com decisao: seguir, pausar ou descartar.",
    criterio_absorcao:
      "Consegue defender uma decisao mesmo quando o preco parece tentador.",
    foco_mentor: "Puxar a turma para criterio, nao para coragem.",
  },
  {
    semana: 4,
    periodo: "25/05 a 31/05",
    titulo: "Semana da diligencia",
    tema: "Documento, obra e realidade antes da compra",
    objetivo:
      "Criar o habito de investigar antes de calcular lucro.",
    trilha_leilao: "Matricula, onus, debitos, posse, passivos e leitura documental.",
    trilha_house_flipping: "Orcamento de obra, escopo minimo, contingencia e itens que valorizam.",
    atividades: [
      "Treinar leitura de matricula ou documento equivalente.",
      "Montar checklist documental em ordem de verificacao.",
      "Estimar obra em categorias: essencial, valorizacao e risco.",
      "Definir informacoes faltantes antes de comprar.",
    ],
    entrega: "Checklist de diligencia + orcamento inicial com contingencia.",
    criterio_absorcao:
      "Consegue apontar o que ainda falta saber antes de fazer proposta ou dar lance.",
    foco_mentor: "Premiar quem pausa por criterio; diligencia boa evita prejuizo bonito.",
  },
  {
    semana: 5,
    periodo: "01/06 a 07/06",
    titulo: "Caixa blindado",
    tema: "Viabilidade financeira e gestao de risco",
    objetivo:
      "Transformar oportunidade em conta completa com teto, reserva, prazo e margem.",
    trilha_leilao: "Viabilidade financeira, custos, impostos, desocupacao, ITBI, registro e teto de lance.",
    trilha_house_flipping: "Caixa, obra, prazo de venda, custo de capital e margem minima.",
    atividades: [
      "Preencher uma planilha de viabilidade.",
      "Rodar cenario conservador, base e otimista.",
      "Definir regra de stop por margem insuficiente.",
      "Registrar a diferenca entre lucro bruto e lucro real.",
    ],
    entrega: "Conta de viabilidade com teto de lance/proposta e margem de seguranca.",
    criterio_absorcao:
      "Consegue rejeitar uma oportunidade boa no papel quando a conta real nao fecha.",
    foco_mentor: "Cobrar numeros, premissas e margem; sem numero, nao tem jogo.",
  },
  {
    semana: 6,
    periodo: "08/06 a 14/06",
    titulo: "Execucao sem panic buy",
    tema: "Disciplina operacional",
    objetivo:
      "Ensaiar decisao sob pressao sem abandonar processo.",
    trilha_leilao: "Execucao de leilao, lance maximo, disputa, emocional e pos-lance imediato.",
    trilha_house_flipping: "Marketing e venda, narrativa do ativo, fotos, canais e ajuste de preco.",
    atividades: [
      "Simular uma disputa com teto de lance definido.",
      "Escrever um roteiro de pos-lance.",
      "Criar uma ficha de anuncio para o imovel final.",
      "Definir gatilhos de ajuste de preco.",
    ],
    entrega: "Roteiro de execucao + plano de venda inicial.",
    criterio_absorcao:
      "Consegue manter a regra mesmo quando o jogo parece pedir improviso.",
    foco_mentor: "Observar impulso e reforcar que oportunidade perdida e melhor que erro caro.",
  },
  {
    semana: 7,
    periodo: "15/06 a 21/06",
    titulo: "Posse com metodo",
    tema: "Depois da compra, o lucro ainda pode fugir",
    objetivo:
      "Entender que fechamento, posse, registro, negociacao e saida fazem parte da mesma operacao.",
    trilha_leilao: "Pos-arrematacao, carta, registro, posse, ocupacao e negociacao.",
    trilha_house_flipping: "Negociacao, propostas, fechamento, objecoes e protecao de margem.",
    atividades: [
      "Montar checklist de pos-arrematacao.",
      "Simular uma conversa de desocupacao/negociacao.",
      "Criar roteiro de resposta a proposta baixa.",
      "Registrar custos de atraso e atrito.",
    ],
    entrega: "Plano de pos-compra e negociacao com riscos de atraso.",
    criterio_absorcao:
      "Consegue explicar como posse, prazo e negociacao mudam o lucro final.",
    foco_mentor: "Trazer realidade pratica: ganhar no lance nao e ganhar na operacao.",
  },
  {
    semana: 8,
    periodo: "22/06 a 28/06",
    titulo: "Fechamento da temporada",
    tema: "Banca final e metodo repetivel",
    objetivo:
      "Defender uma compra ou descarte com tese completa e reutilizavel.",
    trilha_leilao: "Projeto final de arrematacao: edital, risco, conta, plano de posse e decisao.",
    trilha_house_flipping: "Escala e repeticao: funil, criterios, playbook e proxima rodada.",
    atividades: [
      "Escolher um caso real ou simulado.",
      "Montar tese de compra ou descarte.",
      "Apresentar riscos, conta, prazo e saida.",
      "Registrar o playbook pessoal da proxima temporada.",
    ],
    entrega: "Banca final: parecer de investimento com decisao defendida.",
    criterio_absorcao:
      "Consegue sustentar uma decisao completa usando processo, numeros e risco.",
    foco_mentor: "Encerrar com criterio: menos show, mais metodo repetivel.",
  },
];
