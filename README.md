# web-service-template

Template de serviço web em TypeScript. Já vem com build, lint e testes configurados e com uma verificação automática (CI) que confere tudo a cada pull request.

## Pré-requisitos

- Node a partir da versão 22.13.
- O Node 26 é o recomendado: a versão fica registrada no arquivo `.nvmrc`, e o CI usa a mesma. Com o nvm, rode `nvm use` na pasta do projeto.

## Instalação

```
npm ci
```

Instala as dependências exatamente como estão no arquivo de travamento de versões (`package-lock.json`).

## Como rodar localmente

| Comando                | O que faz                                                                    |
| ---------------------- | ---------------------------------------------------------------------------- |
| `npm run start:dev`    | Sobe a aplicação em modo de desenvolvimento, que reinicia a cada mudança.    |
| `npm run build`        | Compila a aplicação com a CLI do NestJS e gera a saída na pasta `dist/`.     |
| `npm start`            | Sobe a aplicação já compilada (depende de um `npm run build` anterior).      |
| `npm run typecheck`    | Confere os tipos de todos os arquivos, inclusive os testes, sem gerar saída. |
| `npm run lint`         | Aponta problemas de código com o oxlint (configuração em `.oxlintrc.json`).  |
| `npm run format`       | Formata o projeto com o Prettier (configuração em `.prettierrc`).            |
| `npm run format:check` | Confere se o projeto está formatado, sem alterar nada.                       |
| `npm test`             | Roda a suíte de testes uma vez, com o Vitest.                                |

## Configuração

A configuração vem de variáveis de ambiente, lidas pelo módulo de configuração do NestJS e validadas quando a aplicação sobe. Se um valor for inválido, a aplicação não sobe e a mensagem diz qual variável está errada.

Para configurar localmente, copie o arquivo de exemplo e ajuste os valores:

```
cp .env.example .env
```

O arquivo `.env` é lido automaticamente quando existe e não vai para o repositório. Sem ele, valem as variáveis do sistema. Uma variável do sistema tem prioridade sobre a do `.env`.

| Variável   | Descrição                         | Valores aceitos                       | Padrão      |
| ---------- | --------------------------------- | ------------------------------------- | ----------- |
| `PORT`     | Porta em que a aplicação escuta.  | Número inteiro de 1 a 65535.          | `3000`      |
| `NODE_ENV` | Ambiente em que a aplicação roda. | `development`, `test` ou `production` | obrigatória |

`PORT` vazia vale como não definida. `NODE_ENV` não tem padrão: sem ela a aplicação não sobe e a mensagem diz o que falta. O `npm test` já define `NODE_ENV=test`, e para rodar localmente basta copiar o `.env.example`, que traz `NODE_ENV=development`. Cada nova configuração do projeto entra no `.env.example` e nesta tabela.

Cada comando de checagem termina com falha quando encontra um problema e mostra o arquivo e o motivo.

## Validação de entrada

Toda entrada das rotas (corpo, parâmetros da URL e consulta) é validada por classes (DTOs) com `class-validator`, sem ligar rota a rota. A configuração fica em um só lugar, `configureApp`, usada pela aplicação e pelos testes de ponta a ponta. Campos que não estão na classe são recusados, números que chegam como texto na URL são convertidos, e uma entrada inválida recebe 400 com a lista dos campos errados.

O módulo `examples` mostra o uso: `POST /examples` valida o corpo, `GET /examples/:id` converte o parâmetro e `GET /examples?limit=` converte a consulta. Em um teste de ponta a ponta, chame `configureApp(app)` antes de `app.init()`.

## Erros

Todo erro da API sai no mesmo formato, inclusive rota inexistente e erro de validação:

```json
{ "statusCode": 404, "message": "Recurso não existe", "path": "/examples/9" }
```

- `statusCode` é o código HTTP, `message` é sempre um texto e `path` é o caminho da requisição, sem a consulta.
- Erros de validação (400) trazem também `errors`, uma lista de `{ "field", "message" }` com cada campo errado e o motivo, em português.
- Para lançar um erro previsto, use as exceções prontas do NestJS: `BadRequestException`, `UnauthorizedException`, `ForbiddenException`, `NotFoundException` e `ConflictException`. O filtro global converte todas para o formato acima.
- Um erro inesperado responde 500 com a mensagem "Erro interno do servidor", sem detalhes nem pilha. A pilha vai só para o log, pelo `Logger` do NestJS, sem o corpo da requisição.
- O filtro e a validação são ligados no `configureApp`, usado pela aplicação e pelos testes de ponta a ponta.

## Verificação automática (CI)

O CI tem três checagens independentes, cada uma em um arquivo próprio, e cada uma aparece separada no pull request:

- Build: roda `npm run build`.
- Lint: roda `npm run typecheck`, `npm run lint` e `npm run format:check`, nessa ordem. Se um passo falhar, os seguintes não rodam.
- Testes: roda `npm test`.

As três rodam ao mesmo tempo em todo pull request e em todo push na `main`, com os mesmos comandos descritos acima e o Node registrado no `.nvmrc`. Uma não para as outras: quando algo quebra, a checagem que falhou fica vermelha com o motivo, e os motivos das demais aparecem juntos.

## Padrão de código

O código segue o padrão de estilo instalado pelo claude-kit: nomes em inglês, um único `export default` no final de cada arquivo, imports internos pelo apelido `@/` e a formatação do Prettier. O lint confere o que dá para conferir automaticamente:

- import que sobe de pasta (`../`) e import de namespace (`import * as`);
- export nomeado, export que não está no final do arquivo e export default sem nome;
- `import type` para o que é só tipo;
- tipo de retorno explícito nas funções;
- promessa sem `await` (análise de tipos);
- `any` explícito.

Os arquivos do NestJS (módulos, controllers, services, DTOs, guards, pipes, interceptors e filtros) podem usar export nomeado, que é a convenção do framework, e ficam fora da regra do `import type`: o Nest lê os tipos do construtor em tempo de execução para injetar as dependências, e um `import type` apagaria essa referência. Nomes em inglês e tipos em pasta própria ficam com a revisão. O TypeScript também liga checagens além do modo estrito, como variáveis sem uso e acesso a índice que pode não existir.

O apelido `@/` funciona no TypeScript, nos testes e na aplicação compilada: o build do NestJS o troca pelo caminho relativo de cada arquivo.

## Contribuindo

O padrão de branches e commits está em `.github/CONTRIBUTING.md`.
