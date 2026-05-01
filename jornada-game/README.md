# Arena da Arrematacao

MVP web gamificado para jornada de **Leilao de Imoveis** e **House Flipping** com:

- login por participante;
- personagem automatico por usuario;
- avatar exclusivo por participante;
- plano semanal com "o que deve estar consolidado";
- conteudo de estudo por semana com leitura focada;
- materiais clicaveis por semana;
- testes (quiz) por semana;
- progresso em `%` por trilha;
- leaderboard por XP.
- desafios semanais com bonus de XP;
- badges de conquista;
- painel do mentor para acompanhar evolucao da turma.

## 1) Rodar agora (modo demo local)

1. Na pasta `jornada-game`, copie `config.example.js` para `config.js`.
2. Mantenha `APP_MODE: "local"` no arquivo `config.js`.
3. Suba um servidor estatico (exemplo com Python do runtime):

```powershell
& "C:/Users/Andreatta/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe" -m http.server 5500
```

4. Abra `http://localhost:5500`.

No modo local, cada navegador tem seu proprio banco local (`localStorage`).

Atalhos uteis de demo:

- `http://localhost:5500/index.html?autologin=enzo`
- `http://localhost:5500/index.html?autologin=andre`
- `http://localhost:5500/material.html?track=leilao&week=5&section=materials`

## 2) Modo online compartilhado (link publico para a turma)

### Supabase

1. Crie um projeto no Supabase.
2. Execute o SQL em `supabase/schema.sql`.
3. Copie `config.example.js` para `config.js`.
4. Em `config.js`, configure:

```js
const config = {
  APP_MODE: "supabase",
  SUPABASE_URL: "https://SEU-PROJETO.supabase.co",
  SUPABASE_ANON_KEY: "SUA_ANON_KEY",
};

export default config;
```

5. Publique a pasta em um host estatico (Vercel, Netlify ou Cloudflare Pages).

Com `APP_MODE: "supabase"`, todos entram clicando no personagem e compartilham ranking, progresso e feedback do mentor.

> MVP sem login: qualquer pessoa com o link pode escolher qualquer personagem. Para a turma piloto isso deixa a entrada simples; depois podemos adicionar codigo individual.

### Vercel

Se tiver Vercel CLI autenticado:

```powershell
vercel --prod
```

Se preferir pela interface:

1. Crie um projeto na Vercel.
2. Aponte para esta pasta `jornada-game`.
3. Publique como site estatico.
4. O link final ficara parecido com `https://arena-da-arrematacao.vercel.app`.

## Regras de XP

- `Estudo concluido`: +15 XP
- `Pratica aplicada`: +20 XP
- `Conhecimento consolidado`: +25 XP
- `Quiz`: `nota * 0.4` XP
- `Desafio semanal concluido`: bonus automatico por semana consolidada

## Fluxo de estudo da semana

Cada trilha agora mostra:

- `Conteudo da semana`
- `Materiais clicaveis`
- `Material obrigatorio`
- `Resumo para consolidar`
- `Caso pratico`
- `Teste de absorcao`

O botao `Marcar como li/assisti` e separado do checkbox `Estudo concluido`.
Primeiro o participante consome o conteudo; depois ele libera a etapa de estudo no tracker.

## Participantes demo criados automaticamente

No modo local ou online, a app cria estes participantes da turma piloto:

1. `Mentor` - painel do mentor
2. `André` - participante
3. `Enzo`
4. `Leticia`
5. `Eliz`
6. `Luca`

No fluxo atual, nao precisa senha: basta clicar no personagem.

Ao entrar como **Mentor**, o painel de mentor aparece com:

- media da turma;
- tabela de progresso individual;
- foco recomendado por participante.

## Notas

- Este MVP foi pensado para acelerar a validacao da jornada.
- Depois da validacao, o proximo passo natural e migrar para app com backend dedicado e trilhas editaveis por painel admin.
