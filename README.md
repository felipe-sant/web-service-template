# web-service-template

Template para começar um serviço web (API) com NestJS e TypeScript sem montar a base do zero. É para quem vai criar um projeto pessoal ou entre amigos e quer começar direto pela regra do seu negócio.

## O que já vem pronto

- API com NestJS, rotas em `/api/v1`, saúde em `/health` e documentação interativa em `/docs`.
- Validação de entrada, formato único de erro e log de requisições em JSON.
- Configuração validada na subida, cabeçalhos de segurança, CORS fechado por padrão e desligamento que espera as requisições em andamento.
- Base de banco com PostgreSQL e Prisma, ainda sem tabelas, e banco em memória (PGlite) para os testes.
- Testes com Vitest, lint com oxlint, formatação com Prettier, Docker Compose, CI no GitHub Actions e Dependabot.
- Agentes, regras e skills do Claude instalados em `.claude/` pelo claude-kit, com o contexto do projeto em `CLAUDE.md`.

Não há domínio de exemplo: o único endpoint do template é `/health`. Para criar o primeiro, veja "Criar o primeiro domínio".

## Primeiros passos

Depois de criar o seu repositório com o botão "Use this template" no GitHub:

1. **Renomeie o projeto.** No `package.json`, ajuste `name`, `description`, `keywords`, `author`, `repository`, `bugs` e `homepage`. Depois rode `npm install --package-lock-only --ignore-scripts` para o `package-lock.json` acompanhar. Troque também o título deste README, o título e a versão da documentação da API (`DOCS_TITLE` e `DOCS_VERSION` em `src/common/setupDocs.ts`; a versão é independente da do pacote) e o `CLAUDE.md`. Se quiser, os nomes das imagens em `.github/workflows/container.yml`.
2. **Ajuste a licença.** No `LICENSE`, troque o titular e o ano. Se o projeto não for MIT, troque o arquivo e o campo `license` do `package.json`.
3. **Configure e rode.** Com o Node e o Docker instalados:

```
cp .env.example .env
npm ci
docker compose up -d db
npm run db:migrate:deploy
npm run start:dev
```

A aplicação fica em http://localhost:3000 (confira em `/health`). Enquanto o projeto não tiver migrações, não há o que aplicar e o `db:migrate:deploy` termina sem erro. Para subir tudo em containers, veja "Rodar com containers".

4. **Teste.** `npm test` roda sem banco e sem Docker.

## Organização de pastas

| Caminho        | O que tem                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `src/main.ts`  | Ponto de entrada da aplicação.                                                                     |
| `src/common/`  | O que vale para toda a API: erros, validação, logs, segurança, documentação e conexão com o banco. |
| `src/config/`  | Variáveis de ambiente e a validação delas.                                                         |
| `src/modules/` | Um módulo por domínio, com controller, service, DTOs e repositório. Vem só com o `health`.         |
| `src/types/`   | Tipos compartilhados, um por arquivo, em uma pasta por assunto.                                    |
| `test/`        | Testes de ponta a ponta. Em `test/support/` ficam os apoios de teste, como o banco em memória.     |
| `prisma/`      | Modelo do banco (`schema.prisma`) e migrações.                                                     |
| `.claude/`     | Agentes, regras e skills do Claude.                                                                |
| `.github/`     | CI, Dependabot, modelos de issue e de pull request e guia de contribuição.                         |

Os testes unitários ficam ao lado do arquivo testado (`*.test.ts`).

## Pré-requisitos

- Node a partir da versão 26. A versão fica registrada no arquivo `.nvmrc`, e o CI usa a mesma. Com o nvm, rode `nvm use` na pasta do projeto.

## Instalação

```
npm ci
```

Instala as dependências exatamente como estão no arquivo de travamento de versões (`package-lock.json`) e, em seguida, gera sozinho o cliente do banco (código que o Prisma cria a partir do modelo, em `src/generated/`, fora do git). Depois de mudar o modelo do banco, gere de novo com `npm run db:generate`.

## Como rodar localmente

| Comando                     | O que faz                                                                    |
| --------------------------- | ---------------------------------------------------------------------------- |
| `npm run start:dev`         | Sobe a aplicação em modo de desenvolvimento, que reinicia a cada mudança.    |
| `npm run build`             | Compila a aplicação com a CLI do NestJS e gera a saída na pasta `dist/`.     |
| `npm start`                 | Sobe a aplicação já compilada (depende de um `npm run build` anterior).      |
| `npm run typecheck`         | Confere os tipos de todos os arquivos, inclusive os testes, sem gerar saída. |
| `npm run lint`              | Aponta problemas de código com o oxlint (configuração em `.oxlintrc.json`).  |
| `npm run format`            | Formata o projeto com o Prettier (configuração em `.prettierrc`).            |
| `npm run format:check`      | Confere se o projeto está formatado, sem alterar nada.                       |
| `npm test`                  | Roda a suíte de testes uma vez, com o Vitest.                                |
| `npm run db:generate`       | Gera o cliente do banco a partir do modelo (`prisma/schema.prisma`).         |
| `npm run db:migrate:dev`    | Cria uma migração nova a partir do modelo e aplica no banco local.           |
| `npm run db:migrate:deploy` | Aplica no banco as migrações que ainda não foram aplicadas.                  |

## Configuração

A configuração vem de variáveis de ambiente, lidas pelo módulo de configuração do NestJS e validadas quando a aplicação sobe. Se um valor for inválido, a aplicação não sobe e a mensagem diz qual variável está errada.

Para configurar localmente, copie o arquivo de exemplo e ajuste os valores:

```
cp .env.example .env
```

O arquivo `.env` é lido automaticamente quando existe e não vai para o repositório. Sem ele, valem as variáveis do sistema. Uma variável do sistema tem prioridade sobre a do `.env`.

| Variável              | Descrição                                                                          | Valores aceitos                                                                              | Padrão                                                      |
| --------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `PORT`                | Porta em que a aplicação escuta.                                                   | Número inteiro de 1 a 65535.                                                                 | `3000`                                                      |
| `NODE_ENV`            | Ambiente em que a aplicação roda.                                                  | `development`, `test` ou `production`                                                        | obrigatória                                                 |
| `LOG_LEVEL`           | Nível de detalhe do log.                                                           | `error`, `warn`, `log`, `debug` ou `verbose`                                                 | `log`                                                       |
| `DOCS_ENABLED`        | Liga a página de documentação da API.                                              | `true` ou `false`                                                                            | ligada em `development` e `test`, desligada em `production` |
| `CORS_ORIGINS`        | Origens externas liberadas pelo CORS.                                              | Lista separada por vírgula de origens `http` ou `https`, sem caminho                         | nenhuma                                                     |
| `DATABASE_URL`        | Endereço do banco PostgreSQL, com usuário, senha, servidor, porta e nome do banco. | URL `postgresql://` ou `postgres://`, como `postgresql://usuario:senha@localhost:5432/banco` | obrigatória                                                 |
| `SHUTDOWN_TIMEOUT_MS` | Prazo, em milissegundos, para terminar as requisições em andamento ao desligar.    | Inteiro positivo                                                                             | `10000`                                                     |

`PORT` vazia vale como não definida. `NODE_ENV` e `DATABASE_URL` não têm padrão: sem elas a aplicação não sobe e a mensagem diz o que falta. A mensagem de `DATABASE_URL` mostra só a regra, nunca o valor, para a senha não aparecer em log. O `npm test` já define `NODE_ENV=test`, e para rodar localmente basta copiar o `.env.example`, que traz `NODE_ENV=development`. Cada nova configuração do projeto entra no `.env.example` e nesta tabela.

Cada comando de checagem termina com falha quando encontra um problema e mostra o arquivo e o motivo.

## Endereços e versões das rotas

Todas as rotas da API ficam em `/api/v<versão>/...`, com a v1 como padrão: por exemplo, `GET /api/v1/orders/42`. Um endereço sem o prefixo, como `/orders/42`, responde 404 "Rota não encontrada" no formato padrão de erro. Ficam fora do prefixo e da versão a saúde (`/health`, endereço fixo para monitoramento) e a documentação (`/docs` e `/docs-json`).

- Rota nova: escreva o controller normalmente. Sem indicar versão, ele entra na v1.
- Rota numa versão nova: marque só o método que muda, sem repetir o resto da API. As demais rotas continuam na v1.

```ts
@Controller("widgets")
class WidgetsController {
    @Get()
    list(): Widget[] {}

    @Version("2")
    @Get()
    listWithPagination(): Page<Widget> {}
}
```

Aqui `GET /api/v1/widgets` usa `list` e `GET /api/v2/widgets` usa `listWithPagination`. Um controller inteiro pode ir para a v2 com `@Controller({ path: "widgets", version: "2" })`. Uma rota que deve ficar fora de qualquer versão usa `version: VERSION_NEUTRAL`, como a de saúde, e fica sem o prefixo `/api`. O prefixo e a versão são ligados no `configureApp`, usado pela aplicação e pelos testes de ponta a ponta, e a documentação mostra os endereços completos.

## Validação de entrada

Toda entrada das rotas (corpo, parâmetros da URL e consulta) é validada por classes (DTOs) com `class-validator`, sem ligar rota a rota. A configuração fica em um só lugar, `configureApp`, usada pela aplicação e pelos testes de ponta a ponta. Campos que não estão na classe são recusados, números que chegam como texto na URL são convertidos, e uma entrada inválida recebe 400 com a lista dos campos errados.

O `test/validation.e2e.test.ts` mostra a validação de corpo, parâmetro e consulta, com o controller e os DTOs de `test/support/samples.controller.ts` e `test/support/samples.dto.ts`. Em um teste de ponta a ponta, chame `configureApp(app)` antes de `app.init()`.

## Erros

Todo erro da API sai no mesmo formato, inclusive rota inexistente e erro de validação:

```json
{ "statusCode": 404, "message": "Recurso não existe", "path": "/api/v1/orders/9" }
```

- `statusCode` é o código HTTP, `message` é sempre um texto e `path` é o caminho da requisição, sem a consulta.
- Erros de validação (400) trazem também `errors`, uma lista de `{ "field", "message" }` com cada campo errado e o motivo, em português.
- Para lançar um erro previsto, use as exceções prontas do NestJS: `BadRequestException`, `UnauthorizedException`, `ForbiddenException`, `NotFoundException` e `ConflictException`. O filtro global converte todas para o formato acima.
- Um erro inesperado responde 500 com a mensagem "Erro interno do servidor", sem detalhes nem pilha. A pilha vai só para o log, pelo `Logger` do NestJS, sem o corpo da requisição.
- O filtro e a validação são ligados no `configureApp`, usado pela aplicação e pelos testes de ponta a ponta.

## Log de requisições

Cada requisição gera uma linha de log em JSON, com apenas método, caminho (sem a consulta depois do `?`), código de resposta e tempo em milissegundos. Corpo, cabeçalhos e consulta nunca são registrados.

```json
{
    "level": "log",
    "message": {
        "method": "GET",
        "path": "/api/v1/orders/1",
        "statusCode": 200,
        "durationMs": 3
    },
    "context": "HTTP"
}
```

- Respostas de sucesso (2xx e 3xx) saem em `log`, erros de quem chama (4xx) em `warn` e erros do servidor (5xx) em `error`.
- O `LOG_LEVEL` define o menor nível de gravidade que aparece: `warn` mostra `error` e `warn`, `log` (padrão) mostra também `log`, e assim por diante até `verbose`. Um valor inválido impede a aplicação de subir.
- A pilha de um erro inesperado vai só para o log do erro, nunca para a linha de requisição nem para a resposta.

## Segurança

- **Cabeçalhos de segurança:** toda resposta, inclusive as de erro, leva os cabeçalhos do `helmet` (por exemplo `X-Content-Type-Options`, `Strict-Transport-Security` e `Content-Security-Policy`).
- **CORS:** por padrão nenhuma origem externa é liberada. Para liberar o frontend, liste as origens em `CORS_ORIGINS`, separadas por vírgula: `CORS_ORIGINS=https://app.exemplo.com,http://localhost:5173`. Cada item precisa ser uma origem completa (`http` ou `https` mais o host, sem caminho nem barra no fim). `*` e qualquer item inválido impedem a aplicação de subir, com uma mensagem que diz a regra. Cookies e credenciais ficam desligados.
- **Desligamento:** ao receber `SIGTERM` ou `SIGINT`, a aplicação para de aceitar conexões, espera as requisições em andamento até `SHUTDOWN_TIMEOUT_MS` (padrão 10000) e fecha. Se o prazo passar, o processo sai com código 1.

## Documentação da API

Com a aplicação rodando, a documentação interativa fica em `/docs` (por exemplo, http://localhost:3000/docs), onde dá para ver e testar as rotas. O arquivo OpenAPI, para baixar ou importar em outras ferramentas, fica em `/docs-json`. A página usa só arquivos servidos pela própria aplicação, sem CDN.

- Para ligar ou desligar, use `DOCS_ENABLED=true` ou `DOCS_ENABLED=false`. Sem a variável, a documentação fica ligada em `development` e `test` e desligada em `production`. Desligada, `/docs` e `/docs-json` respondem 404 no formato padrão de erro.
- Nas rotas `/docs` a política de segurança de conteúdo perde só a regra que força HTTPS, para a página abrir em `http://localhost`. As demais rotas mantêm a política estrita.
- A documentação é escrita com os decoradores do `@nestjs/swagger` nos controllers e nos DTOs. Para documentar uma rota nova, descreva a saída com `@ApiOkResponse` ou `@ApiCreatedResponse` e use `@ApiStandardErrors` para os erros padrão (`hasInput` para 400 e `notFound` para 404).

## Rodar com containers

Um único comando sobe o banco, aplica as migrações e sobe a aplicação:

```
cp .env.example .env
docker compose up --build
```

- A imagem da aplicação usa `node:26-slim`, é montada em etapas (só o código compilado, o cliente do banco e as dependências de produção entram na imagem final) e roda com o usuário `node`, nunca como superusuário.
- As variáveis vêm do mesmo `.env` usado sem containers. O Compose troca apenas `DATABASE_URL`, para apontar para o serviço do banco, e usa `POSTGRES_PASSWORD` do `.env` como senha do PostgreSQL. A senha nunca fica escrita nos arquivos do Compose. Dentro do container, `NODE_ENV` também vem do `.env`.
- As migrações rodam num serviço próprio (`migrate`), numa imagem enxuta só com o Prisma e como usuário `node`, que aplica o que falta e termina. A aplicação só sobe depois que ele conclui com sucesso, e ele só roda depois que o banco passa no teste de saúde.
- A porta publicada no seu computador é a `PORT` do `.env` (3000 quando não definida), aberta só em `127.0.0.1`: outras máquinas da rede não alcançam a aplicação.
- A senha do banco aparece em dois lugares do `.env`: em `POSTGRES_PASSWORD` e dentro de `DATABASE_URL`, que é o que a aplicação usa fora do container. Quem troca uma precisa trocar a outra. Como a senha entra crua na URL, use uma senha segura para URL (letras e números; caracteres como `@`, `:`, `/`, `?` e `#` quebram a URL, a menos que sejam codificados com `%`).
- O container da aplicação tem um teste de saúde que chama `/health`. Esse endereço só prova que a aplicação está de pé: como ela sobe mesmo sem banco, `/health` não prova que o banco responde.
- Para parar, `docker compose down`. Para apagar também os dados do banco, `docker compose down -v`.
- Para rodar a aplicação fora do container, use `npm run start:dev` com o banco do Compose (`docker compose up -d db`).

## Banco de dados

O template usa PostgreSQL com o Prisma. O PostgreSQL é o banco relacional mais comum em serviços web, e o Prisma descreve as tabelas num arquivo só (`prisma/schema.prisma`), gera um cliente com tipos e cuida das migrações. A conexão vem de `DATABASE_URL`, validada quando a aplicação sobe. A aplicação sobe mesmo com o banco fora do ar: a conexão só abre na primeira consulta, então só as rotas que usam o banco respondem 500 nesse caso. Ao desligar, a conexão fecha depois das requisições em andamento.

**Subir o banco localmente.** O jeito principal é o Docker Compose, que sobe o PostgreSQL 19 junto com a aplicação (veja "Rodar com containers"). Para subir só o banco, use `docker compose up -d db`. A porta 5432 do banco fica publicada apenas em `127.0.0.1`, e os dados ficam num volume nomeado, que sobrevive a `docker compose down`. Para recomeçar do zero, use `docker compose down -v`.

Se você já usava este ambiente com o PostgreSQL 17, o banco não sobe com os dados antigos. Se não precisa deles, apague-os com `docker compose down -v`. Se precisa, antes de atualizar o projeto exporte o banco com `docker compose exec -T db pg_dump -U postgres app > copia.sql`. Depois de atualizar, apague os dados antigos, suba só o banco e importe com `docker compose exec -T db psql -U postgres app < copia.sql`.

**Migrações.** Cada mudança nas tabelas vira uma pasta em `prisma/migrations/`, com um arquivo SQL que vai para o git.

- Mudou o modelo em `prisma/schema.prisma`? Rode `npm run db:migrate:dev -- --name <o-que-mudou>`. O comando cria a migração e aplica no banco local; confira o SQL gerado antes de commitar.
- `npm run db:migrate:deploy` só aplica as migrações que ainda não foram aplicadas e não cria nada. É o comando para qualquer ambiente fora da sua máquina. A aplicação nunca migra sozinha ao subir.
- O Prisma não tem "desfazer". Para voltar atrás, crie uma migração nova que desfaça a mudança (ou, no banco local, recomece do zero).

**Testes.** Os testes não precisam de banco nem de Docker. A função `createTestDatabase` (`test/support/createTestDatabase.ts`) sobe o PGlite (PostgreSQL rodando dentro do Node), aplica as migrações de `prisma/migrations/` e devolve um cliente Prisma e um `close` para encerrar o banco.

## Criar o primeiro domínio

O exemplo abaixo usa um domínio fictício, `orders`; troque pelo seu. As rotas ficam em `/api/v1/orders` pelo prefixo global, então o controller declara só `@Controller("orders")`.

1. **Modelo.** Acrescente o `model` em `prisma/schema.prisma`:

```prisma
model Order {
  id        String   @id @default(uuid()) @db.Uuid
  title     String   @db.VarChar(120)
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  @@map("orders")
}
```

2. **Migração e cliente.** Com o banco no ar (`docker compose up -d db`), rode `npm run db:migrate:dev -- --name create_orders`, confira o SQL criado em `prisma/migrations/` e commite. Depois rode `npm run db:generate` para atualizar o cliente.
3. **Tipos.** Em `src/types/orders/`, um por arquivo: o registro como vem do banco, a entrada de criação, as opções de listagem e a saída HTTP.
4. **Contrato do repositório.** Em `src/modules/orders/orders.repository.ts`, uma classe abstrata com as operações que o service precisa. Ela é também o token de injeção, e o service depende só dela.
5. **Repositório Prisma.** Em `prisma-orders.repository.ts`, implemente a classe abstrata recebendo o `PrismaClient` pelo construtor. Devolva `null` quando não achar e deixe o service decidir o erro. O `PrismaModule` é global, então o módulo não precisa importá-lo.
6. **Service.** Regra do domínio e erros do Nest (`NotFoundException`). Converta o registro para a saída campo a campo, para campos internos não saírem na resposta.
7. **DTOs.** Em `dto/`, as entradas (corpo, parâmetros e consulta) com `class-validator`, cada regra com mensagem em português, e as saídas para a documentação.
8. **Controller e OpenAPI.** Documente cada rota com `@ApiTags`, `@ApiOperation`, `@ApiCreatedResponse` ou `@ApiOkResponse` e `@ApiStandardErrors` (`hasInput` para 400, `notFound` para 404).
9. **Módulo.** Ligue o repositório real ao token e registre o módulo nos `imports` do `AppModule` (`src/app.module.ts`):

```ts
@Module({
    controllers: [OrdersController],
    providers: [OrdersService, { provide: OrdersRepository, useClass: PrismaOrdersRepository }],
})
class OrdersModule {}

export { OrdersModule }
```

10. **Testes.** Escreva-os antes do código de cada passo. Importe os apoios de `test/support/` pelo apelido `@test/` (por exemplo, `@test/support/createTestDatabase.js`): caminho que sobe de pasta (`../`) é recusado pelo lint.
    - Service e DTOs: testes unitários com um repositório falso em memória (por exemplo, `test/support/InMemoryOrdersRepository.ts`) e, nos DTOs, `plainToInstance` com `validateSync`.
    - Rotas: e2e em `test/` com `Test.createTestingModule({ imports: [OrdersModule] })`, `.overrideProvider(OrdersRepository).useValue(...)` com o falso, e `configureApp(app)`. Não precisa de banco.
    - Repositório Prisma: use `createTestDatabase` e passe `database.prisma` ao construtor. Rode os mesmos casos contra o falso, para ele se comportar como o real.

## Verificação automática (CI)

O CI tem quatro checagens independentes, cada uma em um arquivo próprio, e cada uma aparece separada no pull request:

- Build: roda `npm run build`.
- Lint: roda `npm run typecheck`, `npm run lint` e `npm run format:check`, nessa ordem. Se um passo falhar, os seguintes não rodam.
- Testes: roda `npm test`.
- Container: constrói a imagem da aplicação e a das migrações, roda a imagem das migrações num PostgreSQL de teste (o passo falha se ela não terminar com sucesso), sobe a aplicação e espera o teste de saúde dela passar, e confere que não roda como superusuário. No fim, mostra os logs e remove os containers. Não publica a imagem em nenhum registro.

O cliente do banco é gerado na instalação (`npm ci`), então os três já o encontram pronto. As quatro rodam ao mesmo tempo em todo pull request e em todo push na `main`, com os mesmos comandos descritos acima e o Node registrado no `.nvmrc`. Uma não para as outras: quando algo quebra, a checagem que falhou fica vermelha com o motivo, e os motivos das demais aparecem juntos.

## Atualização das dependências

O Dependabot (configuração em `.github/dependabot.yml`) abre pull requests de atualização toda segunda-feira, para quatro frentes: pacotes do npm, ações do GitHub Actions, imagens do Dockerfile (`node:26-slim`) e imagens do Docker Compose (`postgres:19`). Cada frente (npm, GitHub Actions, Docker e Compose) tem no máximo 5 pull requests abertos ao mesmo tempo; os demais esperam até algum ser mesclado ou fechado. Nada é mesclado sozinho: cada um passa pelo CI e é revisado como qualquer outro.

- Os pacotes `@nestjs/*` vêm juntos num pull request só nas correções e melhorias (patch e minor), para ficarem sempre em versões que combinam. Versão maior vem em pull request separado.
- A versão maior do TypeScript é ignorada, porque a ferramenta de build do NestJS (`@nestjs/cli`) ainda não funciona com o TypeScript 7. Quando ela der suporte, tire o `typescript` da lista `ignore` do `.github/dependabot.yml`.
- Um pull request por pacote, exceto o NestJS e o Prisma: `prisma` e os pacotes `@prisma/*` vêm juntos num pull request só, apenas em correções e melhorias (patch e minor). Versão maior do Prisma é ignorada e se atualiza à mão, de propósito. Ignorar pelo tipo de atualização vale só para as atualizações de versão: as correções de segurança continuam sendo abertas, mesmo quando exigem uma versão maior. Isso depende de as "Dependabot security updates" estarem ligadas nas configurações do repositório. O `@electric-sql/pglite` e o `pglite-prisma-adapter` (usados só nos testes) andam no mesmo grupo, mas só em correções (patch): são versões 0.x, em que uma versão minor já pode quebrar, e o PGlite precisa continuar na 0.4.x que o Prisma usa.
- O título segue o padrão de commits (`Build :rocket:` para npm e GitHub Actions, `Chore :see_no_evil:` para imagens Docker), sem número de issue. O restante do título e a descrição saem em inglês, porque o Dependabot não permite traduzir.
- Os pull requests não levam etiqueta, porque o repositório não tem uma para dependências.
- As versões de `effect` e `mysql2` ficam fixadas de propósito na seção `overrides` do `package.json`: elas existem só para zerar vulnerabilidades da ferramenta de desenvolvimento do Prisma. As atualizações de versão do Dependabot só olham dependências declaradas no projeto, então não mexem nelas, mas as atualizações de segurança podem alterar dependências transitivas do arquivo de travamento, como essas duas. Revise e remova essas duas linhas quando o Prisma passar a trazer versões corrigidas.
- O Node (`.nvmrc`, `engines` e `@types/node`) e a versão do PostgreSQL só mudam quando a imagem do Dockerfile e a do Compose mudam, então olhe essas atualizações juntas com o `.nvmrc`.

## Padrão de código

O código segue o padrão de estilo instalado pelo claude-kit: nomes em inglês, um único `export default` no final de cada arquivo, imports internos pelo apelido `@/` e a formatação do Prettier. O lint confere o que dá para conferir automaticamente:

- import que sobe de pasta (`../`) e import de namespace (`import * as`);
- export nomeado, export que não está no final do arquivo e export default sem nome;
- `import type` para o que é só tipo;
- tipo de retorno explícito nas funções;
- promessa sem `await` (análise de tipos);
- `any` explícito.

Os arquivos do NestJS (módulos, controllers, services, DTOs, guards, pipes, interceptors, filtros e repositórios) podem usar export nomeado, que é a convenção do framework, e ficam fora da regra do `import type`: o Nest lê os tipos do construtor em tempo de execução para injetar as dependências, e um `import type` apagaria essa referência. Nomes em inglês e tipos em pasta própria ficam com a revisão. O TypeScript também liga checagens além do modo estrito, como variáveis sem uso e acesso a índice que pode não existir.

O apelido `@/` funciona no TypeScript, nos testes e na aplicação compilada: o build do NestJS o troca pelo caminho relativo de cada arquivo.

## Contribuindo

O padrão de branches e commits está em `.github/CONTRIBUTING.md`.
