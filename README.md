# ZUM! — Soda tropical

Site interativo de uma marca fictícia de refrigerantes cítricos, feito com TypeScript, Vite, Three.js e GSAP.

Role a página, use as setas do teclado ou abra o menu **Sabores** para explorar Toranja rosa, Limão-taiti e Laranja-baía.

## Executar localmente

Com Node.js 22.12 ou superior e npm instalados, execute na pasta do projeto:

```sh
npm ci
npm run dev
```

Abra [127.0.0.1:5173](http://127.0.0.1:5173/). No VS Code, depois de instalar as dependências, você também pode usar **F5** para iniciar o servidor e abrir o Edge.

## Build e publicação

`npm run build` verifica os tipos e gera o site em `dist/`.

Para publicar no GitHub Pages, selecione **GitHub Actions** em **Settings → Pages → Source**. O fluxo de publicação roda a cada push na branch `main` e também pode ser iniciado pela aba **Actions**.
