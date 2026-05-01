// Conteudo editavel da Semana 1.
// Andre pode alterar textos, links e quiz aqui sem mexer no codigo da app.
//
// Regras simples:
// - Mantenha as casas "03", "04", "05" e "08".
// - Em quiz.gabarito, use o texto exato de uma das opcoes.
// - url_pdf pode ser um arquivo local em ./materials/ ou um link publico.
// - Na casa 04, prefira fichas curtas. O PDF deve ser apenas material fonte opcional.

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
        titulo: "Fichas da Arena - leitura do jogo",
        descricao: "Resumo guiado para entender o que olhar antes de se empolgar com desconto.",
        formato: "fichas",
        url_pdf: "./materials/arena_da_arrematacao.pdf",
        nota_andre:
          "Leia como jogador: cada ficha revela uma regra do tabuleiro. Se uma regra nao ficou clara, nao avance o peao.",
        fichas: [
          {
            titulo: "Modalidade muda o ritmo",
            texto: "Judicial, extrajudicial e venda direta nao sao nomes diferentes para a mesma compra. Cada modalidade muda prazo, rito, forma de pagamento e tipo de risco.",
            exemplo: "Um desconto maior no judicial pode compensar menos se o caminho ate a posse for mais longo.",
            alerta: "Nao compare oportunidades so pelo percentual de desconto.",
          },
          {
            titulo: "Edital e a regra da mesa",
            texto: "Antes do lance, o edital diz quem pode jogar, como paga, quando paga, quais custos aparecem e o que acontece se voce descumprir.",
            exemplo: "Se o pagamento e a vista em prazo curto, a oportunidade precisa caber no caixa antes de caber no desejo.",
            alerta: "Lance sem edital lido vira aposta, nao metodo.",
          },
          {
            titulo: "Ocupacao tambem e custo",
            texto: "Imovel ocupado pode ser oportunidade, mas exige entender quem esta la, qual caminho de desocupacao e quanto tempo isso pode travar o capital.",
            exemplo: "Dois imoveis com mesmo desconto podem ter lucros diferentes se um estiver livre e outro ocupado.",
            alerta: "Posse lenta pode comer a margem que parecia segura.",
          },
          {
            titulo: "Desconto bruto nao decide",
            texto: "A decisao boa junta desconto, custos, prazo, risco juridico, liquidez e objetivo da operacao.",
            exemplo: "Um imovel com menor desconto pode ser melhor se tiver pagamento claro, posse simples e saida rapida.",
            alerta: "O jogo e comprar problema controlado, nao comprar qualquer problema barato.",
          },
        ],
        checklist: [
          "Eu sei dizer qual e a modalidade da oportunidade.",
          "Eu sei onde o edital fala de pagamento, comissao e prazos.",
          "Eu consigo separar desconto, risco, ocupacao e posse.",
          "Eu consigo explicar por que desconto bruto nao decide sozinho.",
        ],
        acao: "Marcar fichas como entendidas",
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
        titulo: "Fichas do Flip - conta antes da obra",
        descricao: "Resumo guiado para entender house flipping como operacao de compra, reforma e saida.",
        formato: "fichas",
        url_pdf: "./materials/arena_da_arrematacao.pdf",
        nota_andre:
          "No flip, a obra e so uma fase do jogo. A decisao nasce antes: compra, prazo, reforma e saida.",
        fichas: [
          {
            titulo: "Compra define boa parte do lucro",
            texto: "O flip comeca na entrada. Se a compra ja nasce cara, a reforma precisa fazer milagre e a venda fica pressionada.",
            exemplo: "Comprar 8% abaixo do mercado pode nao bastar se a reforma e o prazo consumirem toda a margem.",
            alerta: "Preco baixo nao e igual a bom negocio.",
          },
          {
            titulo: "Reforma precisa ter tese",
            texto: "A reforma boa nao e a mais bonita; e a que melhora liquidez e preco percebido para o comprador certo.",
            exemplo: "Cozinha, banheiro e pintura podem vender melhor que uma obra grande sem impacto na decisao do comprador.",
            alerta: "Obra sem publico-alvo vira gosto pessoal caro.",
          },
          {
            titulo: "Tempo parado entra na conta",
            texto: "Condominio, IPTU, juros, oportunidade perdida e demora de venda reduzem margem mesmo sem aparecerem na obra.",
            exemplo: "Um flip que parecia bom em 60 dias pode ficar ruim em 180 dias.",
            alerta: "Prazo tambem e custo.",
          },
          {
            titulo: "Saida vem antes da entrada",
            texto: "Antes de comprar, voce precisa imaginar quem compra depois, por quanto, em quanto tempo e com qual diferencial.",
            exemplo: "Se os anuncios comparaveis ficam meses parados, talvez o problema seja liquidez, nao acabamento.",
            alerta: "Nao compre uma reforma sem enxergar a venda.",
          },
        ],
        checklist: [
          "Eu consigo estimar preco de compra, reforma, prazo e venda.",
          "Eu sei quem seria o comprador final.",
          "Eu consigo explicar onde a reforma cria valor.",
          "Eu consigo dizer quando um imovel barato deve ser descartado.",
        ],
        acao: "Marcar fichas como entendidas",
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
