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

| Variável              | Descrição                                                                       | Valores aceitos                                                      | Padrão                                                      |
| --------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------- |
| `PORT`                | Porta em que a aplicação escuta.                                                | Número inteiro de 1 a 65535.                                         | `3000`                                                      |
| `NODE_ENV`            | Ambiente em que a aplicação roda.                                               | `development`, `test` ou `production`                                | obrigatória                                                 |
| `LOG_LEVEL`           | Nível de detalhe do log.                                                        | `error`, `warn`, `log`, `debug` ou `verbose`                         | `log`                                                       |
| `DOCS_ENABLED`        | Liga a página de documentação da API.                                           | `true` ou `false`                                                    | ligada em `development` e `test`, desligada em `production` |
| `CORS_ORIGINS`        | Origens externas liberadas pelo CORS.                                           | Lista separada por vírgula de origens `http` ou `https`, sem caminho | nenhuma                                                     |
| `SHUTDOWN_TIMEOUT_MS` | Prazo, em milissegundos, para terminar as requisições em andamento ao desligar. | Inteiro positivo                                                     | `10000`                                                     |

`PORT` vazia vale como não definida. `NODE_ENV` não tem padrão: sem ela a aplicação não sobe e a mensagem diz o que falta. O `npm test` já define `NODE_ENV=test`, e para rodar localmente basta copiar o `.env.example`, que traz `NODE_ENV=development`. Cada nova configuração do projeto entra no `.env.example` e nesta tabela.

Cada comando de checagem termina com falha quando encontra um problema e mostra o arquivo e o motivo.

## Endereços e versões das rotas

Todas as rotas da API ficam em `/api/v<versão>/...`, com a v1 como padrão: `GET /api/v1/examples/42`. Um endereço sem o prefixo, como `/examples/42`, responde 404 "Rota não encontrada" no formato padrão de erro. Ficam fora do prefixo e da versão a saúde (`/health`, endereço fixo para monitoramento) e a documentação (`/docs` e `/docs-json`).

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

O módulo `examples` mostra o uso: `POST /api/v1/examples` valida o corpo, `GET /api/v1/examples/:id` converte o parâmetro e `GET /api/v1/examples?limit=` converte a consulta. Em um teste de ponta a ponta, chame `configureApp(app)` antes de `app.init()`.

## Erros

Todo erro da API sai no mesmo formato, inclusive rota inexistente e erro de validação:

```json
{ "statusCode": 404, "message": "Recurso não existe", "path": "/api/v1/examples/9" }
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
        "path": "/api/v1/examples/1",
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
