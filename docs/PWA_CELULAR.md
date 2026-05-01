# PWA celular

Esta camada permite usar a Arena da Arrematacao de duas formas:

- Versao web: continua abrindo pelo link normal do Vercel.
- Versao celular instalavel: o mesmo link pode ser adicionado a tela inicial do celular como app.

## Arquivos da camada PWA

- `manifest.webmanifest`: nome, cores, icones e modo standalone.
- `service-worker.js`: cache basico com estrategia network-first para evitar prender o usuario em versao antiga.
- `pwa.js`: registra o service worker e mostra o botao de instalacao quando o navegador permitir.
- `icons/`: icones usados pelo Android, Chrome, iOS e atalhos.

## Como testar

1. Publique no Vercel, pois a instalacao PWA precisa de HTTPS.
2. Abra o link no Chrome Android.
3. Toque em `Instalar app` quando o botao aparecer.
4. No iPhone, abra no Safari, toque em compartilhar e depois em `Adicionar a Tela de Inicio`.

## Atualizacoes

Quando publicar uma nova versao, mantenha a versao web e a PWA alinhadas:

1. Suba os arquivos alterados.
2. Se alterar arquivos principais, atualize os parametros `?v=` em `index.html`.
3. Se mudar arquivos precacheados, atualize `CACHE_NAME` em `service-worker.js`.
4. Abra o app uma vez com internet para o service worker buscar a versao nova.

## Observacao

O PWA nao substitui a versao web. Ele apenas instala a mesma aplicacao em modo app, com icone e tela cheia no celular.
