# Publicacao automatica com GitHub + Vercel

Objetivo: parar de fazer upload manual a cada ajuste.

## Como vai funcionar

1. O projeto fica em um repositorio GitHub.
2. A Vercel fica conectada a esse repositorio.
3. Toda vez que houver um `push` na branch principal, a Vercel publica a versao nova.
4. A versao web e a versao instalavel no celular usam os mesmos arquivos, entao atualizam juntas.

## Fluxo diario recomendado

1. Codex faz a alteracao na pasta local.
2. Testamos em `http://127.0.0.1:4173/index.html`.
3. Salvamos um commit com uma mensagem curta.
4. Enviamos para o GitHub.
5. A Vercel publica automaticamente.

## Primeiro setup

### 1. Criar repositorio no GitHub

Sugestao de nome:

```text
arena-arrematacao
```

Crie vazio, sem README, sem `.gitignore` e sem license, porque o projeto local ja tem esses arquivos.

### 2. Conectar com Vercel

Na Vercel:

1. Abra o projeto da Arena.
2. Va em `Settings`.
3. Procure `Git`.
4. Conecte o repositorio `arena-arrematacao`.
5. Framework preset: `Other`.
6. Build command: vazio.
7. Output directory: vazio ou raiz do projeto.

## Comandos depois que o GitHub existir

Substitua `URL_DO_REPOSITORIO` pela URL HTTPS do GitHub.

```powershell
git remote add origin URL_DO_REPOSITORIO
git add .
git commit -m "Publica versao PWA inicial"
git push -u origin main
```

## Atualizacoes futuras

Depois do primeiro setup, o ciclo fica:

```powershell
git add .
git commit -m "Descreve a melhoria"
git push
```

## Observacoes importantes

- Se alterar `app.js`, `styles.css` ou `service-worker.js`, manter os parametros `?v=` e o `CACHE_NAME` atualizados ajuda celulares a receberem a versao nova.
- `config.js` esta no projeto porque a app estatica precisa dele em producao. A chave usada deve ser publica/publishable, nunca service role.
- A pasta `.vercel/` nao deve ir para o GitHub.
