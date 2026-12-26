# AGENTS.md

Este arquivo orienta agentes de IA ao trabalhar neste repositório.

## Sobre o projeto

**clone-tabnews-ia** é uma reimplementação do [TabNews](https://tabnews.com.br), feita para o curso [curso.dev](https://curso.dev) com o uso de agentes de IA.

## Stack

- **Next.js** com **App Router** (versões em `package.json`)
- JavaScript (sem TypeScript)
- **PostgreSQL** local no Docker (`compose.yaml`), com as credenciais em `.env.development`. Se existir, a `DATABASE_URL` tem prioridade sobre elas e usa SSL (ex.: Neon, na Vercel)
- Versão do Node.js fixada em `package.json` (`engines.node`), que o CI lê, e repetida em `.nvmrc` para o nvm. Ao mudar uma, mude a outra

## Comandos

```bash
npm install     # instala as dependências
npm run db:up   # sobe o banco local no Docker e espera ficar pronto
npm run db:down # desliga o banco local (os dados ficam no volume)
npm run dev     # servidor de desenvolvimento
npm run build   # build de produção
npm run start   # sobe o build de produção
npm test        # sobe o banco, faz o build, sobe o servidor, roda os testes e desliga o servidor
npm run lint    # verifica o código com o ESLint
npm run format  # formata os arquivos com o Prettier
npm run format:check  # só verifica a formatação, sem alterar arquivos
```

## Fluxo de trabalho (GitHub Flow)

Toda mudança segue o [GitHub Flow](https://docs.github.com/pt/get-started/using-github/github-flow). Nunca faça commit direto na `main`.

1. Atualize a `main` antes de começar: `git switch main && git pull --ff-only`.
2. Crie a branch a partir dela, com um nome curto e descritivo: `git switch -c nome-da-branch`.
3. Faça os commits, envie a branch e abra um pull request para a `main`.
4. Faça o merge só depois que o CI passar.
5. Depois do merge, volte para a `main`, atualize-a e apague a branch local e a remota.

## Convenções

- Mensagens de commit em português, no imperativo (ex.: "Migra o site para Next.js...").
- Conteúdo e interface em português do Brasil.
- Toda rota precisa de um teste E2E, que acessa o servidor e o banco de verdade, sem mocks. O teste fica em `tests/`, no mesmo caminho da rota e com o nome do método (ex.: `app/api/v1/status/route.js` → `tests/api/v1/status/get.test.js`).
