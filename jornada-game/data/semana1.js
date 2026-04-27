// Conteudo editavel da Semana 1.
// Andre pode alterar textos, links e quiz aqui sem mexer no codigo da app.
//
// Regras simples:
// - Mantenha as casas "03", "04", "05" e "08".
// - Em quiz.gabarito, use o texto exato de uma das opcoes.
// - url_pdf pode ser um arquivo local em ./materials/ ou um link publico.

export const SEMANA1 = {
  leilao: {
    casas: {
      "03": {
        titulo: "Mi Casa 174 com Priscila Perini",
        descricao: "Panorama de entrada para quem quer entender leilao de imoveis do zero.",
        url_video: "https://www.youtube.com/watch?v=3GU_UEOzKR8",
        nota_andre:
          "Assista procurando uma coisa: o que muda na decisao quando voce troca desconto por risco, prazo e forma de pagamento.",
      },
      "04": {
        titulo: "Arena da Arrematacao - fundamentos da jornada",
        descricao: "Material base da Arena para acompanhar a abertura da jornada sem sair da app.",
        url_pdf: "./materials/arena_da_arrematacao.pdf",
        nota_andre:
          "Nao tente decorar o PDF. Marque os pontos que mudam a decisao: modalidade, pagamento, ocupacao e caminho ate a posse.",
      },
      "05": {
        titulo: "Caso real: tres caminhos no mesmo bairro",
        descricao:
          "Em uma mesma semana apareceram 3 imoveis no mesmo bairro: um judicial com prazo e rito mais longos, um extrajudicial ocupado com pagamento curto e uma venda direta com desconto menor, mas caminho de posse mais simples.",
        nota_andre:
          "O desconto bruto nao decide sozinho. Primeiro descubra qual problema voce esta comprando junto com o imovel.",
        entrega:
          "Classificar qual oportunidade merece diligencia primeiro e justificar por que desconto bruto nao decide sozinho.",
        checkpoints: [
          "Identificar a modalidade em menos de 30 segundos.",
          "Apontar o principal risco de cada opcao.",
          "Separar risco juridico, risco de ocupacao, forma de pagamento e velocidade de posse.",
          "Dizer qual oportunidade vai primeiro para a proxima etapa e por que.",
        ],
      },
      "08": {
        titulo: "Quiz de absorcao S1",
        descricao: "Validar se modalidade, edital e risco ja viraram criterio de decisao.",
        nota_andre: "Se errar, volte para a casa 04 antes de tentar de novo. O objetivo e absorcao, nao chute.",
        quiz: [
          {
            pergunta: "No leilao judicial, qual lei processual e a base principal?",
            opcoes: ["CPC", "CLT", "CDC", "Lei das S.A."],
            gabarito: "CPC",
          },
          {
            pergunta: "Qual modalidade costuma envolver alienacao fiduciaria?",
            opcoes: ["Extrajudicial", "Judicial penal", "Usucapiao", "Inventario"],
            gabarito: "Extrajudicial",
          },
          {
            pergunta: "Antes do lance, a prioridade e:",
            opcoes: [
              "Comprar rapido para nao perder",
              "Diligencia e leitura do edital",
              "Pagar sinal antecipado ao corretor",
              "Publicar anuncio de revenda",
            ],
            gabarito: "Diligencia e leitura do edital",
          },
        ],
      },
    },
  },
  house_flipping: {
    casas: {
      "03": {
        titulo: "A verdade sobre house flipping",
        descricao: "Panorama em video para entender compra, reforma e revenda como operacao de giro.",
        url_video: "https://www.youtube.com/watch?v=WsxUSfUJnac",
        nota_andre:
          "Assista separando tres variaveis: preco de compra, custo da reforma e prazo de saida. O lucro mora na combinacao.",
      },
      "04": {
        titulo: "Arena da Arrematacao - fundamentos da jornada",
        descricao: "Material base da Arena para conectar leilao, margem, reforma e saida desde a S1.",
        url_pdf: "./materials/arena_da_arrematacao.pdf",
        nota_andre:
          "Use o PDF como mapa. Mesmo no flip, a decisao boa nasce de processo, margem e saida pensada antes da compra.",
      },
      "05": {
        titulo: "Caso real: barato que nao girava",
        descricao:
          "Um apartamento barato parecia perfeito para revenda, mas a planta exigia obra em cozinha e banheiro, o condominio era alto e os anuncios comparaveis mostravam liquidez lenta naquele predio.",
        nota_andre:
          "Preco baixo pode ser convite ou armadilha. No flip, tempo parado tambem e custo.",
        entrega:
          "Apresentar uma tese curta dizendo se o ativo serve para flip ou se deve ser descartado apesar do preco de entrada.",
        checkpoints: [
          "Definir quem compra o produto final.",
          "Mostrar por que tempo parado derruba lucro.",
          "Explicar como compra, reforma, condominio, prazo e revenda formam uma unica conta.",
          "Definir qual informacao faltante precisa ser validada antes de fazer proposta.",
        ],
      },
      "08": {
        titulo: "Quiz de absorcao S1",
        descricao: "Validar se o modelo de compra, reforma e revenda ja esta claro.",
        nota_andre: "O flip precisa caber em uma conta simples antes de caber em uma obra.",
        quiz: [
          {
            pergunta: "No flip, prazo impacta lucro final?",
            opcoes: ["Sim", "Nao"],
            gabarito: "Sim",
          },
          {
            pergunta: "Flip depende apenas da compra barata.",
            opcoes: ["Verdadeiro", "Falso"],
            gabarito: "Falso",
          },
          {
            pergunta: "Qual objetivo central?",
            opcoes: ["Giro com margem controlada", "Renda mensal imediata", "Aposentadoria automatica"],
            gabarito: "Giro com margem controlada",
          },
        ],
      },
    },
  },
};
