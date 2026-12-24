# web-service-template

Template para começar um serviço web (API) com NestJS e TypeScript sem montar a base do zero, para projetos pessoais e de amigos. O guia completo está no `README.md`: primeiros passos, configuração e como criar o primeiro domínio. Em um projeto criado pelo template, troque este texto pelo objetivo do projeto.

## Stack

NestJS 12, TypeScript, PostgreSQL com Prisma 7, Vitest com PGlite, oxlint, Prettier, npm, Docker Compose e GitHub Actions.

## Organização de pastas

- `src/common/`: o que vale para toda a API (erros, validação, logs, segurança, documentação, banco).
- `src/config/`: variáveis de ambiente e a validação delas.
- `src/modules/`: um módulo por domínio. Vem só com o `health`.
- `src/types/`: tipos compartilhados, um por arquivo, em uma pasta por assunto.
- `test/`: testes de ponta a ponta e apoios em `test/support/`. Os unitários ficam ao lado do arquivo testado.
- `prisma/`: modelo do banco e migrações.

As rotas ficam em `/api/v1`; `/health` e `/docs` ficam fora do prefixo.

## Comandos principais

- `npm ci`: instala e gera o cliente do banco.
- `docker compose up -d db`: sobe só o banco.
- `npm run start:dev`: roda a aplicação.
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check` e `npm run build`: checagens.
- `npm run db:migrate:dev`, `npm run db:migrate:deploy` e `npm run db:generate`: banco.

## Variáveis de ambiente

Os nomes e um exemplo de cada estão em `.env.example`; copie para `.env`, que não vai para o repositório. A validação fica em `src/config/validateEnvironment.ts`, e a tabela com cada variável está no `README.md`.
