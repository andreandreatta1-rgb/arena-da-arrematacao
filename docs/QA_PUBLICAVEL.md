# QA publicavel - Arena da Arrematacao

## Dialogo simulado com uma IA usuaria

**Mentor:** Voce abriu a app. O que acha que precisa fazer primeiro?

**IA usuaria:** Eu vejo personagens. Agora entendo melhor que preciso escolher um personagem para entrar, mas antes parecia mais uma tela de cadastro. A frase "voce entra como um pino no tabuleiro" ajuda.

**Mentor:** Ao entrar no jogo, qual e a regra principal?

**IA usuaria:** Agora eu vejo "Trilha em S", "Casa 02 de 10" e o pino do jogador. Isso me diz que e um percurso. Antes eu poderia achar que eram cards soltos.

**Mentor:** Voce entende onde comeca e onde termina?

**IA usuaria:** Sim. A casa 01 tem "Largada" e a casa 10 tem "Chegada". Isso reforca a sensacao de jogo.

**Mentor:** Onde aparece o conteudo?

**IA usuaria:** Quando clico em uma casa, abre o painel lateral. A casa 03 e video, a casa 04 e PDF, a casa 08 e quiz. A frase de ajuda abaixo do tabuleiro explica isso.

**Mentor:** O PDF esta facil de ler?

**IA usuaria:** No painel lateral ele ainda e uma previa. Agora existe "Abrir PDF em tela cheia", entao fica claro que a leitura real deve acontecer no modal maior.

**Mentor:** O progresso faz sentido para quem ainda nao comecou?

**IA usuaria:** Sim. Enzo aparece com 0% nas duas trilhas e 0 XP. Isso remove a sensacao de que a app ja decidiu por mim.

## Melhorias aplicadas nesta rodada

- Entrada ficou mais direta: "escolha seu personagem" agora explica que o usuario vira um pino.
- Tabuleiro ganhou HUD de percurso: "Trilha em S", casa atual e instrucao de jogo.
- Casas 01 e 10 ganharam "Largada" e "Chegada".
- Casa atual ganhou pino/avatar do participante.
- Casas de conteudo 03, 04 e 05 ficam acessiveis no inicio da semana, em vez de parecerem bloqueadas demais.
- PDF da casa 04 ganhou acao de leitura em tela cheia.
- Dados demo antigos do Supabase passam a ser ignorados na app para os participantes do piloto.
- Seeds locais foram zeradas para novos ambientes.
- Foi criado SQL opcional de reset fisico do Supabase: `supabase/reset_piloto_semana1.sql`.

## Validacao executada

- Sintaxe validada com Node para `app.js`, `seeds.js`, `data.js`, `data/semana1.js` e `data/planoJornada.js`.
- Desktop Chrome: selecao de participante, entrada na Arena, 10 casas no tabuleiro, HUD, pino, Largada/Chegada e PDF em tela cheia.
- Mobile Chrome: selecao horizontal de personagens, entrada na Arena, 10 casas, HUD visivel e XP inicial 0.
- PDF local confirmado com status 200 e `Content-Type: application/pdf`.

## Proximos testes recomendados

- Teste com participante real: pedir para cada pessoa dizer em uma frase o que deve fazer primeiro.
- Teste de tarefa: "Abra o PDF da casa 04 e volte para o tabuleiro".
- Teste de absorcao: "Faca o quiz da casa 08 depois de marcar estudo e pratica".
- Teste de publicacao: apos upload na Vercel, abrir em janela anonima e validar Enzo com 0%.
