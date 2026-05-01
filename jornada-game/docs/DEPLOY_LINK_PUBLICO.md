# Publicar a Arena da Arrematacao

Este guia cria um link publico para a turma usar de lugares diferentes.

## Resultado esperado

- Um link parecido com `https://arena-da-arrematacao.vercel.app`
- Participantes entram clicando no personagem.
- Ranking, progresso e feedback do Mentor ficam compartilhados via Supabase.

## 1. Criar o Supabase

1. Acesse Supabase e crie um novo projeto.
2. Abra o SQL Editor.
3. Cole e execute todo o conteudo de `supabase/schema.sql`.
4. Va em Project Settings > API.
5. Copie:
   - Project URL
   - anon public key

## 2. Configurar a app

Na pasta `jornada-game`, crie `config.js` com este modelo:

```js
const config = {
  APP_MODE: "supabase",
  SUPABASE_URL: "https://SEU-PROJETO.supabase.co",
  SUPABASE_ANON_KEY: "SUA_ANON_KEY_PUBLICA",
};

export default config;
```

Troque `SUPABASE_URL` e `SUPABASE_ANON_KEY` pelos valores do seu projeto.

## 3. Publicar na Vercel pela interface

1. Acesse Vercel e crie um novo projeto.
2. Importe/publicar a pasta `jornada-game`.
3. Framework: Other.
4. Build command: deixe vazio.
5. Output directory: deixe vazio ou use `.`.
6. Deploy.

## 4. Testar antes de divulgar

Abra o link final e valide:

- A tela mostra `Mentor`, `André`, `Enzo`, `Leticia`, `Eliz`, `Luca`.
- Entrar como `André` abre o tabuleiro.
- Entrar como `Mentor` abre o painel do mentor.
- Fazer uma acao no tabuleiro muda o ranking/progresso.
- Abrir em outro navegador mostra o mesmo progresso.

## Observacao importante

Este MVP nao usa senha. Qualquer pessoa com o link pode clicar em qualquer personagem.
Para a turma piloto isso deixa a entrada simples. Depois podemos adicionar codigo individual por participante.
