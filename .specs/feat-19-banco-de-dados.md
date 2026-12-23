# Adicionar acesso a banco de dados ao template

> Status: implementada
> Tipo: funcionalidade
> Tamanho: grande
> Branch: feat/19-banco-de-dados
> Criada em: 2026-12-21

Issue: #19. Branch empilhada sobre a branch da tarefa nova que põe as rotas da API em `/api/v1` (que por sua vez sai da #17), e não mais diretamente sobre a `feat/17-documentacao-openapi`.

## Objetivo

Quase todo backend precisa de banco de dados, e hoje o template não tem nenhum. Esta tarefa deixa o template com o banco já configurado: conexão lida da configuração validada na subida, um fluxo de migrações com comandos para criar e aplicar mudanças nas tabelas, e um domínio de exemplo de notas que grava e lê dados seguindo a organização de pastas do projeto. Os testes do exemplo rodam sem precisar de um banco instalado, e o README ensina a subir o banco local, rodar as migrações e criar um domínio novo com acesso a dados.

## Regras

- RN-01: O banco é o PostgreSQL e a ferramenta de acesso a dados é o Prisma. O motivo fica registrado no README: banco relacional mais usado nos projetos, migrações geradas a partir de um único arquivo de modelo, e consultas com tipos checados. Fonte: usuário.
- RN-02: Cada pacote novo passa pelo roteiro "Dependência nova" do padrão de segurança, com o resultado registrado nesta especificação, e todos os pacotes do Prisma ficam na mesma versão estável (7.10.1), nunca na versão de teste (release candidate). Depois de instalar, a checagem de vulnerabilidades é rodada e registrada. Fonte: usuário e padrão de segurança.
- RN-03: O endereço de conexão com o banco (`DATABASE_URL`) é sempre obrigatório e é validado quando a aplicação sobe, como as outras variáveis. Ele precisa ser um endereço PostgreSQL. Fonte: usuário.
- RN-04: Nenhuma mensagem de erro, linha de log, resposta da API ou relatório mostra o endereço de conexão nem a senha, nem em parte. A mensagem de configuração inválida diz só a regra, sem repetir o valor recebido. Fonte: usuário e padrão de segurança.
- RN-05: As migrações são criadas e aplicadas só por comandos próprios. A aplicação nunca altera as tabelas sozinha ao subir. Nenhum banco de ambiente real é tocado nesta tarefa. Fonte: usuário.
- RN-06: As migrações ficam no repositório. O Prisma não gera o "desfazer" de uma migração: desfazer é manual (apagar a tabela à mão) ou feito por uma migração nova. Isso fica avisado no README. Fonte: usuário.
- RN-07: Existe um domínio de exemplo novo, notas, que cria uma nota, busca uma nota pelo identificador e lista notas, nos endereços `/api/v1/notes` e `/api/v1/notes/:id`, seguindo o padrão de rotas da tarefa nova (todas as rotas da API em `/api/v1`, menos saúde e documentação). O domínio de exemplo antigo (exemplos, sem banco) continua como está. Fonte: usuário.
- RN-08: As respostas do domínio de notas mostram só os campos de saída definidos para a resposta: identificador, título, conteúdo e data de criação. Campos internos do banco, como a data da última alteração, nunca saem na resposta. Fonte: usuário e issue #19.
- RN-09: O identificador da nota é um UUID, gerado pelo sistema, para não deixar adivinhar quantas notas existem nem a próxima nota. Fonte: usuário (pediu evitar enumeração).
- RN-10: O título da nota é obrigatório, tem de 1 a 120 caracteres e não pode ser feito só de espaços. É gravado como foi enviado, sem cortar espaços. Fonte: usuário e product-owner.
- RN-11: O conteúdo da nota é opcional. Quando enviado, tem de 1 a 2000 caracteres e não pode ser feito só de espaços (mesma regra do título); conteúdo vazio é recusado. Conteúdo enviado como nulo vale como não enviado. Sem conteúdo, a resposta mostra o conteúdo nulo. Fonte: product-owner.
- RN-12: A lista de notas é paginada com `limit` (padrão 10, de 1 a 100, como no exemplo antigo) e `offset` (padrão 0, inteiro de 0 a 2147483647, o maior inteiro do banco), mostra as mais novas primeiro (no empate, pelo identificador) e devolve as notas junto com o `limit` e o `offset` usados, sem o total. O README explica que a lista acabou quando vêm menos notas que o `limit`. Fonte: usuário e product-owner.
- RN-13: Erros seguem o formato padrão da #15. Nota inexistente responde 404 com a mensagem "Nota não encontrada". Identificador que não é UUID e entrada inválida respondem 400 com a lista dos campos errados. Falha no banco responde 500 com a mensagem genérica, sem detalhes. Fonte: usuário, product-owner e issue #15.
- RN-14: As rotas de notas aparecem na documentação da API, descritas à mão como na #17, com os erros padrão. Fonte: usuário e issue #17.
- RN-15: Ao desligar, a conexão com o banco só fecha depois que as requisições em andamento terminam. Fonte: usuário e issue #16.
- RN-16: A aplicação não abre conexão com o banco ao subir: a conexão é aberta na primeira consulta. Com o banco fora do ar, a aplicação sobe e só as rotas que usam o banco respondem 500. Fonte: usuário.
- RN-17: Os testes do domínio de notas rodam sem banco externo: a regra do domínio é testada com um repositório falso em memória, e o acesso real ao banco é testado contra um PostgreSQL que roda dentro do próprio Node (PGlite), com as migrações reais aplicadas. Fonte: usuário.
- RN-18: O código de acesso ao banco é gerado automaticamente logo depois da instalação das dependências, na máquina de quem desenvolve e no CI, para que instalar e rodar os testes funcione de primeira, antes do build, da conferência de tipos, do lint e dos testes. Também existe um comando para gerá-lo de novo à mão. Esse código gerado não vai para o repositório. Fonte: usuário.
- RN-19: Para rodar o banco localmente, o README ensina um comando simples do Docker com o PostgreSQL em versão fixa (17), com usuário, senha e porta iguais aos do arquivo de exemplo de configuração. A #20 vai trocar isso por um arquivo de composição. Fonte: usuário.
- RN-20: O README explica a escolha e o motivo, como subir o banco, copiar a configuração de exemplo, rodar as migrações e a aplicação, como criar um domínio novo com acesso a dados usando notas como modelo, e lista a nova variável. Fonte: usuário e issue #19.
- RN-21: O arquivo de exemplo de configuração traz um endereço de banco local de desenvolvimento, com usuário e senha óbvios de desenvolvimento (postgres e postgres), que não são segredo real e combinam com o comando do Docker do README. Fonte: usuário (pediu decidir e justificar); justificativa: com o mesmo valor do comando do Docker, quem clona sobe tudo sem editar nada.
- RN-22: Sem comentários no código e nos arquivos de configuração, sem segredos e sem valores de ambiente reais. Fonte: usuário e padrão de código.
- RN-23: Quando um erro inesperado vem do acesso ao banco, o log registra só o tipo e o código do erro e os pontos do código por onde ele passou, nunca os dados da requisição (título, conteúdo) nem o endereço de conexão. Fonte: padrão de segurança (pedido do Dev Back aceito pela orchestrator).
- RN-24: Toda regra de validação das entradas de notas tem mensagem em português, como no exemplo antigo. Fonte: pedido do Dev Back aceito pela orchestrator, seguindo a #14.

## Critérios de aceite

- CA-01: QUANDO alguém lê o README e esta especificação ENTÃO DEVE encontrar a escolha do PostgreSQL e do Prisma com o motivo, e aqui o resultado da checagem de cada pacote novo. Cobre RN-01, RN-02.
- CA-02: QUANDO a aplicação sobe sem `DATABASE_URL`, ou com ela vazia, ENTÃO ela NÃO DEVE subir, e a mensagem DEVE dizer que `DATABASE_URL` está ausente e qual é o formato aceito. Cobre RN-03.
- CA-03: QUANDO a aplicação sobe com `DATABASE_URL` que não é um endereço PostgreSQL (por exemplo, outro protocolo, texto qualquer ou endereço sem servidor) ENTÃO ela NÃO DEVE subir, e a mensagem DEVE dizer que `DATABASE_URL` é inválida e qual é o formato aceito. Cobre RN-03.
- CA-04: QUANDO `DATABASE_URL` é inválida e contém uma senha ENTÃO a mensagem de erro NÃO DEVE conter a senha, o usuário, o servidor nem qualquer outro pedaço do valor recebido. Cobre RN-04.
- CA-05: QUANDO `DATABASE_URL` é válida ENTÃO a aplicação DEVE subir, e quando as demais variáveis também são inválidas a mensagem DEVE listar todas de uma vez, como hoje. Cobre RN-03.
- CA-06: QUANDO o banco está fora do ar e uma rota que usa o banco é chamada ENTÃO a resposta DEVE ser 500 com "Erro interno do servidor", e nem a resposta nem o log DEVEM conter a senha ou o endereço de conexão completo. Cobre RN-04, RN-13, RN-16.
- CA-07: QUANDO a aplicação sobe com um `DATABASE_URL` válido mas sem banco no endereço ENTÃO ela DEVE subir e responder às rotas que não usam banco (saúde, exemplos, documentação). Cobre RN-16.
- CA-08: QUANDO quem desenvolve muda o modelo do banco e roda o comando de criar migração ENTÃO uma migração nova DEVE ser criada na pasta de migrações e aplicada ao banco local. Cobre RN-05.
- CA-09: QUANDO alguém roda o comando de aplicar migrações num banco vazio ENTÃO a tabela de notas DEVE ser criada, e rodar de novo NÃO DEVE mudar nada. Cobre RN-05.
- CA-10: QUANDO a aplicação sobe ENTÃO ela NÃO DEVE criar nem alterar tabelas. Cobre RN-05.
- CA-11: QUANDO alguém lê o README ENTÃO DEVE encontrar o aviso de que as migrações não têm "desfazer" automático e como desfazer à mão ou com uma migração nova. Cobre RN-06.
- CA-12: QUANDO alguém cria uma nota em `/api/v1/notes` com título válido, com ou sem conteúdo ENTÃO a resposta DEVE ser 201 com identificador UUID, título (exatamente como enviado, sem cortar espaços), conteúdo (nulo quando não enviado ou enviado como nulo) e data de criação no formato ISO 8601, e nada além disso. Cobre RN-07, RN-08, RN-09, RN-10, RN-11.
- CA-13: QUANDO alguém busca uma nota que existe em `/api/v1/notes/:id` ENTÃO a resposta DEVE ser 200 com os mesmos quatro campos, e nada além disso (a data da última alteração não aparece). Cobre RN-08.
- CA-14: QUANDO alguém busca uma nota com um UUID que não existe ENTÃO a resposta DEVE ser 404 no formato padrão, com "Nota não encontrada". Cobre RN-13.
- CA-15: QUANDO alguém busca uma nota com um identificador que não é UUID (por exemplo, `abc` ou `1`) ENTÃO a resposta DEVE ser 400 no formato padrão, apontando o campo `id`. Cobre RN-09, RN-13.
- CA-16: QUANDO alguém cria uma nota com título vazio, só de espaços, com 121 caracteres, sem título, com título que não é texto, com conteúdo vazio, com conteúdo só de espaços, com conteúdo que não é texto, com conteúdo de 2001 caracteres ou com um campo a mais ENTÃO a resposta DEVE ser 400 apontando o campo errado, com a mensagem em português, e nada DEVE ser gravado. Cobre RN-10, RN-11, RN-13, RN-24.
- CA-17: QUANDO alguém cria uma nota com título de 1 ou de 120 caracteres e conteúdo de 2000 caracteres ENTÃO a nota DEVE ser criada (201). Cobre RN-10, RN-11.
- CA-18: QUANDO alguém lista notas em `/api/v1/notes` sem consulta ENTÃO a resposta DEVE ser 200 com até 10 notas, das mais novas para as mais antigas, com `limit` 10 e `offset` 0, e cada nota só com os quatro campos de saída. Cobre RN-08, RN-12.
- CA-19: QUANDO alguém lista com `limit` e `offset` válidos (inclusive `limit` 1 e 100 e `offset` 0 e 2147483647) ENTÃO a resposta DEVE pular `offset` notas e trazer no máximo `limit` notas; com `offset` além do total, a lista DEVE vir vazia; sem nenhuma nota, a lista DEVE vir vazia. Cobre RN-12.
- CA-20: QUANDO alguém lista com `limit` 0, 101, quebrado ou texto, `offset` negativo, quebrado, texto ou 2147483648, ou um parâmetro desconhecido ENTÃO a resposta DEVE ser 400 apontando o campo errado, com a mensagem em português. Cobre RN-12, RN-13, RN-24.
- CA-21: QUANDO alguém abre a documentação da API ENTÃO as três rotas de notas DEVEM aparecer com o formato da entrada, o da saída (só os quatro campos, com o identificador marcado como UUID, o conteúdo como podendo ser nulo e a data como data e hora) e os erros 400, 404 (na busca) e 500. Cobre RN-08, RN-14.
- CA-22: QUANDO a aplicação recebe o pedido de desligar com uma requisição em andamento ENTÃO a requisição DEVE terminar com sucesso e só depois a conexão com o banco DEVE ser fechada. Cobre RN-15.
- CA-23: QUANDO quem desenvolve roda a suíte de testes sem nenhum banco instalado nem Docker ligado ENTÃO todos os testes, inclusive os de notas e os do acesso real ao banco, DEVEM passar. Cobre RN-17.
- CA-24: QUANDO o acesso real ao banco é testado ENTÃO ele DEVE rodar contra um banco criado só pelas migrações do repositório, e criar, buscar e listar DEVEM dar o mesmo resultado que o repositório falso dá nas mesmas situações (ordem, paginação e nota inexistente). Cobre RN-17.
- CA-25: QUANDO alguém instala as dependências num clone limpo, sem `.env` e sem banco, na máquina ou no CI (Build, Lint e Testes) ENTÃO o código de acesso ao banco DEVE ser gerado pela própria instalação, e o build, a conferência de tipos, o lint e os testes DEVEM passar sem nenhum passo a mais. Cobre RN-18.
- CA-26: QUANDO se olha o repositório ENTÃO o código gerado de acesso ao banco NÃO DEVE estar nele, e o lint e o formatador NÃO DEVEM analisá-lo. Cobre RN-18.
- CA-27: QUANDO alguém clona o projeto e segue só o README (instalar, subir o banco pelo Docker, copiar a configuração, aplicar as migrações e subir a aplicação) ENTÃO DEVE conseguir criar, buscar e listar notas de verdade. Cobre RN-19, RN-20, RN-21.
- CA-28: QUANDO alguém lê o README ENTÃO DEVE encontrar o passo a passo para criar um domínio novo com acesso a dados, usando notas como modelo, e `DATABASE_URL` na tabela de variáveis. Cobre RN-20.
- CA-29: QUANDO os testes que já existiam rodam ENTÃO todos DEVEM continuar passando, e as rotas de saúde e de exemplos DEVEM responder como antes. Cobre RN-07, RN-16.
- CA-30: QUANDO se procura no código, nos arquivos de configuração e no arquivo de exemplo de configuração ENTÃO não DEVE haver comentários, segredos nem valores de ambiente reais. Cobre RN-21, RN-22.
- CA-31: QUANDO uma operação no banco falha de forma inesperada ao criar uma nota com título e conteúdo ENTÃO a resposta DEVE ser 500 genérica, e o log DEVE trazer o tipo e o código do erro e os pontos do código, sem o título, o conteúdo, a senha nem o endereço de conexão. Cobre RN-04, RN-13, RN-23.
- CA-33: QUANDO alguém chama `/notes` ou `/notes/:id` sem o prefixo `/api/v1` ENTÃO a resposta DEVE ser 404 no formato padrão, e a documentação DEVE mostrar as rotas de notas com o prefixo. Cobre RN-07, RN-14.
- CA-32: QUANDO a regra de cada campo de entrada de notas é quebrada ENTÃO a mensagem do campo DEVE estar em português e dizer a regra. Cobre RN-24.

## Critérios de sucesso

- O pull request mostra Build, Lint e Testes verdes, com o código de acesso ao banco gerado pela instalação no próprio CI.
- Num clone limpo, `npm ci && npm test` passa de primeira.
- Quem clona o projeto, seguindo só o README, sobe o banco local, aplica as migrações e grava e lê notas pela API ou pela página de documentação.
- A suíte inteira passa numa máquina sem PostgreSQL e sem Docker.
- Criar um domínio novo com banco é seguir os passos do README copiando o domínio de notas.

## Fora do escopo

- Arquivo de composição do Docker (docker compose): fica para a #20, que troca o comando simples do README.
- Dados iniciais (seed), autenticação, alterar e apagar notas, apagar sem remover de fato (soft delete): não foram pedidos.
- MongoDB e outros bancos: o usuário escolheu só o PostgreSQL.
- Ajuste fino do grupo de conexões: valores padrão do driver.
- Checagem de saúde do banco na rota de saúde: não há requisito; a rota de saúde continua como está.
- Teste contra um PostgreSQL de verdade no CI: os testes usam o PGlite. A prova contra o PostgreSQL real é feita à mão, na máquina, na T1 e pelo QA.
- Aplicar migrações e instalar em produção: a ferramenta de migração e de geração fica nas dependências de desenvolvimento. Uma instalação sem elas (só as de produção) faria a geração automática falhar; como isso entra numa imagem ou num passo de entrega fica para a #20.
- Total de itens na lista de notas: a lista não conta o total, para não gastar uma consulta a mais (decisão do product-owner).

## Desenho

### Peças e onde ficam

- Configuração: `DATABASE_URL` entra em `src/config/EnvironmentVariables.ts`, com decorators do `class-validator` como as outras, mas com mensagem própria que nunca repete o valor (a função `invalidValueMessage` atual repete o valor e não pode ser usada nela). Mensagens: `DATABASE_URL ausente (URL postgresql:// ou postgres://, como postgresql://usuario:senha@localhost:5432/banco)` e `DATABASE_URL inválida (URL postgresql:// ou postgres://, como postgresql://usuario:senha@localhost:5432/banco)`. Válida quando o `new URL()` aceita o texto, o protocolo é `postgresql:` ou `postgres:` e há servidor. O `validateEnvironment` só usa as mensagens, não o objeto de erro (que guarda o valor), então não vaza por ele.
- Conexão: `src/common/database/` (o que é comum fica em `common`, o que é do domínio fica no domínio). `PrismaModule` (`prisma.module.ts`), global, fornece e exporta a classe `PrismaClient` gerada como token de injeção, criada por uma fábrica que lê `DATABASE_URL` do `ConfigService` e monta o cliente com o adaptador `PrismaPg` (`@prisma/adapter-pg`). A fábrica fica em `src/common/database/createPrismaClient.ts` (`function createPrismaClient(connectionString: string): PrismaClient`). A fábrica não chama `$connect`: a conexão abre na primeira consulta (RN-16).
- Fechamento: o próprio `PrismaModule` implementa `OnApplicationShutdown` e chama `$disconnect` do cliente. Evidência lida no `@nestjs/core` 12.7.3 (`runShutdownSequence`): a ordem é `onModuleDestroy`, `beforeApplicationShutdown`, `dispose()` (o servidor HTTP espera as requisições em andamento) e só então `onApplicationShutdown`. Por isso `OnModuleDestroy`, sugerido no pedido, fecharia a conexão antes da requisição lenta terminar; o gancho certo é o `OnApplicationShutdown`.
- Código gerado: o gerador `prisma-client` do Prisma 7 grava em `src/generated/prisma/` (dentro de `src` para o `nest build` compilar junto), em ESM e com imports `.js`. Fica no `.gitignore`, no `.prettierignore` e no `ignorePatterns` do `.oxlintrc.json`. O typecheck do projeto passa a incluí-lo; se o código gerado não passar nas opções estritas do `tsconfig.json`, o spike (T1) para e avisa (não afrouxar o `tsconfig` sem decisão).
- Prisma: `prisma/schema.prisma`, `prisma/migrations/` e `prisma.config.ts` na raiz. O `prisma.config.ts` segue o padrão do `vitest.config.ts` (`const config = defineConfig(...)` e `export default config`, porque o lint recusa export default anônimo) e lê o `.env` sem dependência nova, com `process.loadEnvFile` do Node quando o arquivo existe. `prisma generate` precisa rodar sem `.env` e sem `DATABASE_URL` (condição do CI).
- Scripts: `db:generate` (`prisma generate`), `db:migrate:dev` (`prisma migrate dev`, cria e aplica uma migração no banco local: `npm run db:migrate:dev -- --name <nome>`), `db:migrate:deploy` (`prisma migrate deploy`, só aplica as migrações existentes). `postinstall` com `prisma generate` (decisão do usuário): o `npm ci` gera o cliente na máquina e no CI, então os três workflows não mudam. O `db:generate` continua para gerar de novo depois de mudar o modelo.
- Log de erro do banco (RN-23): o `AllExceptionsFilter` (`src/common/all-exceptions.filter.ts`), ao registrar um erro inesperado que vem do Prisma (as classes de erro do namespace `Prisma` do cliente gerado, como `PrismaClientKnownRequestError`, `PrismaClientUnknownRequestError`, `PrismaClientValidationError`, `PrismaClientInitializationError` e `PrismaClientRustPanicError`, ou o erro do driver), registra só o nome da classe, o `code` quando existe e as linhas `at ...` da pilha, sem a primeira linha da pilha (que repete a mensagem) e sem a mensagem, porque a mensagem do Prisma mostra a chamada com os argumentos. Os demais erros continuam como hoje.
- Lint: `**/*.repository.ts` entra na lista de arquivos do Nest no `overrides` do `.oxlintrc.json` (export nomeado liberado e `consistent-type-imports` desligado), porque o repositório recebe o cliente pelo construtor e um `import type` apagaria a referência que o Nest usa para injetar.

### Modelo

`Note` no `schema.prisma`, tabela `notes`:

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id` | UUID | `@id @default(uuid()) @db.Uuid` (UUID v4 gerado pelo Prisma) |
| `title` | `VarChar(120)` | obrigatório |
| `content` | `VarChar(2000)` | opcional (nulo) |
| `createdAt` | `Timestamptz(3)` | `@default(now())`, coluna `created_at`, em milissegundos para bater com o `Date` do JavaScript e com o repositório falso |
| `updatedAt` | `Timestamptz(3)` | `@updatedAt`, coluna `updated_at`, campo interno que nunca sai na resposta |

Índice em `created_at` para a listagem. Ordem da lista: `createdAt` decrescente e, no empate, `id` decrescente (o repositório falso usa a mesma ordem).

### Contrato entre Dev DB e Dev Back (fixado pela T2)

`src/types/notes/Note.types.ts`:

```ts
type Note = {
    id: string
    title: string
    content: string | null
    createdAt: Date
    updatedAt: Date
}

export default Note
```

`src/types/notes/NewNote.types.ts`:

```ts
type NewNote = {
    title: string
    content: string | null
}

export default NewNote
```

`src/types/notes/NoteListOptions.types.ts`:

```ts
type NoteListOptions = {
    limit: number
    offset: number
}

export default NoteListOptions
```

`src/modules/notes/notes.repository.ts` (a classe abstrata é o próprio token de injeção):

```ts
import type NewNote from "@/types/notes/NewNote.types.js"
import type Note from "@/types/notes/Note.types.js"
import type NoteListOptions from "@/types/notes/NoteListOptions.types.js"

abstract class NotesRepository {
    abstract create(note: NewNote): Promise<Note>
    abstract findById(id: string): Promise<Note | null>
    abstract list(options: NoteListOptions): Promise<Note[]>
}

export default NotesRepository
```

- Nota inexistente: o repositório devolve `null`; o `NotesService` lança `NotFoundException("Nota não encontrada")`. Não há classe de erro própria.
- `create` recebe `content` já como `null` quando não foi enviado; o service faz essa troca.
- Implementação real: `src/modules/notes/prisma-notes.repository.ts`, `@Injectable() class PrismaNotesRepository extends NotesRepository`, com `constructor(private readonly prisma: PrismaClient)` (o `PrismaClient` gerado), exportada como `export { PrismaNotesRepository }`. Devolve `Note` com os cinco campos.
- Ligação no módulo, exatamente: `providers: [NotesService, { provide: NotesRepository, useClass: PrismaNotesRepository }]`. Os testes do Dev Back trocam só esse provider com `overrideProvider(NotesRepository).useValue(<repositório em memória>)`, sem precisar do Prisma.
- Repositório falso: `test/support/InMemoryNotesRepository.ts`, do Dev Back, que estende `NotesRepository`, gera UUID v4 com `randomUUID` do `node:crypto`, preenche `createdAt` e `updatedAt` e usa a ordem e a paginação acima.
- Saída HTTP (do Dev Back): `NoteOutput = { id: string; title: string; content: string | null; createdAt: string }` (data em ISO 8601) e `NoteList = { items: NoteOutput[]; limit: number; offset: number }`, em `src/types/notes/`. A conversão de `Note` para `NoteOutput` é explícita, campo a campo, no service.

### Rotas

- Endereços com o prefixo e a versão da tarefa nova: o controller declara só `notes`, e o `/api/v1` vem da configuração global que a tarefa nova põe no lugar comum usado pela aplicação e pelos testes (prefixo `/api` e versionamento por URL do Nest, com `v1` como padrão). Se a tarefa nova pedir que o controller declare a versão, siga o padrão dela.
- `POST /api/v1/notes`: corpo `{ title, content? }`, 201 com `NoteOutput`.
- `GET /api/v1/notes/:id`: `id` validado como UUID, 200 com `NoteOutput`, 404 "Nota não encontrada", 400 se não é UUID.
- `GET /api/v1/notes?limit=&offset=`: 200 com `NoteList`.
- Documentadas com `@ApiTags("notes")`, `@ApiOperation`, `@ApiCreatedResponse`/`@ApiOkResponse` com DTOs de saída e `@ApiStandardErrors`: `{ hasInput: true, notFound: true }` na busca e `{ hasInput: true }` na criação e na lista. DTOs de saída: `NoteOutputDto` (`id` com `format: "uuid"`, `content` com `nullable: true`, `createdAt` com `format: "date-time"`) e `NoteListDto` com `items: NoteOutputDto[]` (`type: [NoteOutputDto]`), `limit` e `offset`.
- Entrada: `content` com `@IsOptional()` aceita ausente e `null` (os dois viram `null`); quando é texto, de 1 a 2000 caracteres e não só espaços. `offset` com `@Max(2147483647)`. Toda regra de DTO leva `message` em português.

### Testes e banco em memória

- `vitest.config.ts` ganha `test.env.DATABASE_URL` com um endereço falso (`postgresql://test:test@127.0.0.1:5432/test_sem_conexao`), para a suíte subir a configuração sem `.env`. Como a conexão é preguiçosa, nada se conecta.
- Utilitário de teste do Dev DB, `test/support/createTestDatabase.ts`: cria um PGlite em memória, executa em ordem os arquivos `migration.sql` de `prisma/migrations/` e devolve um `PrismaClient` ligado a ele pelo adaptador do PGlite, mais uma função para fechar. Isso prova o SQL das migrações do repositório, mas não roda o comando `prisma migrate deploy`; o comando é provado à mão na T1 contra o PostgreSQL do Docker.
- A migração inicial é criada com `prisma migrate diff` a partir do vazio (sem banco) ou com `db:migrate:dev` contra o PostgreSQL local do Docker; os dois comandos `db:migrate:dev` e `db:migrate:deploy` são provados à mão na T1 contra um contêiner temporário, apagado ao fim.

## Dependências avaliadas

Roteiro "Dependência nova" do padrão de segurança. Fatos levantados pela orchestrator no npm em 2026-12-21; o que depende do spike (T1) está marcado.

| Pacote | Onde | Versão | Mantido | Avisos | Compatível | Vale o peso | Situação |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `prisma` | dev | 7.10.1 (tag `prev`; a `latest` é a 8.0.0-rc.45, recusada por ser release candidate) | sim | 4 vulnerabilidades altas transitivas, só na CLI de desenvolvimento (`effect` em `@prisma/config` e `mysql2`), mitigadas com `overrides` no `package.json` (`effect ^3.22.1`, `mysql2 ^3.27.0`); `npm audit` com 0 depois disso | Node `^20.19 \|\| ^22.12 \|\| >=24`, cobre 22.13 e 26; ESM e TS 6 provados na T1 | sim, CLI de migração e geração (RN-01) | aprovado na T1; `overrides` mantidos por decisão do usuário |
| `@prisma/client` | prod | 7.10.1 | sim | 0 no `npm audit` com os `overrides` | provado na T1 | sim, cliente usado em execução | aprovado na T1 |
| `@prisma/adapter-pg` | prod | 7.10.1 (traz `pg ^8.16.3`) | sim | 0 no `npm audit` com os `overrides` | obrigatório no Prisma 7 para PostgreSQL; provado na T1 | sim | aprovado na T1 |
| `@electric-sql/pglite` | dev | 0.4.3 (a 0.6.x existe, mas o Prisma e o adaptador fixam a 0.4.x) | sim, versão de 2026-04-02 | 0 no `npm audit` com os `overrides` | provado na T1 | sim, PostgreSQL dentro do Node para os testes (RN-17) | aprovado na T1 |
| `pglite-prisma-adapter` | dev | 0.7.2 (MIT, publicado em 2026-01-17, peer `@prisma/client >=7.1.0`) | sim | 0 no `npm audit` com os `overrides` | depende de `@prisma/driver-adapter-utils` 7.2.0 com o Prisma em 7.10.1; criar, buscar e listar provados na T1 | sim, liga o Prisma ao PGlite | aprovado na T1 |
| `pg` | não entra direto | vem pelo `@prisma/adapter-pg` | - | - | - | não é usado direto | não adicionar |
| `@types/pg` | não entra | - | - | - | - | não é usado direto | não adicionar |

Decisão do usuário (2026-12-21): manter os `overrides` do `package.json` (`effect ^3.22.1` e `mysql2 ^3.27.0`) que zeram as 4 vulnerabilidades altas transitivas da CLI de desenvolvimento do Prisma 7.10.1. Eles podem sair quando o Prisma corrigir essas dependências.

Se o PGlite ou o adaptador não passarem na checagem ou não funcionarem com o Prisma 7.10.1, a T1 para e o Dev DB avisa a orchestrator. Nenhuma outra estratégia de teste é escolhida sem decisão do usuário.

## Plano de execução

Pré-requisito: a tarefa nova das rotas em `/api/v1` precisa estar commitada na branch base antes da T6 e da T7, e a branch da #19 é atualizada a partir dela. T1 a T5 não dependem dela.

Todos trabalham na mesma pasta da tarefa: cada um adiciona e commita só os próprios arquivos, pelo caminho (padrão de git). Nenhuma tarefa muda fontes do conteúdo sincronizado do claude-kit. Typecheck: não medido nesta branch; a T1 mede com o código gerado e registra. Se passar de um minuto, vira `Typecheck lento` e sai do gate das tarefas.

- Fase 0 (sequencial): T1 (Dev DB, spike). Se a T1 parar, nada mais começa.
- Gate de fase 0: `npm ci && npm run build && npm run typecheck && npm test && npm run lint && npm run format:check`, num clone sem `.env` e sem `DATABASE_URL`; `npm audit` registrado; prova do PGlite e das migrações registrada na T1.
- Fase 1 (sequencial): T2 (Dev DB, contrato). Curta; libera os dois devs.
- Gate de fase 1: `npm run build && npm run typecheck && npm test && npm run lint && npm run format:check`.
- Fase 2 (paralelo): T3 [P] (Dev DB), T5 [P] (Dev DB), T6 [P] (Dev Back). A T4 (Dev DB) começa assim que a T3 for commitada, ainda em paralelo com a T5 e a T6. A T4 mexe no filtro de erros; nenhuma outra tarefa toca nele.
- Gate de fase 2: `npm ci && npm run build && npm run typecheck && npm test && npm run lint && npm run format:check`.
- Fase 3: T7 (Dev Back) depois de T4, T5 e T6 commitadas; T8 [P] (Dev DB) ao mesmo tempo que a T7, em arquivos diferentes; T9 (Dev Back) só depois dos commits da T7 e da T8, porque o README é compartilhado.
- Gate de fase 3 (uma vez, antes do reviewer): `npm ci && npm run build && npm run typecheck && npm test && npm run lint && npm run format:check`, todos com sucesso; depois, com o PostgreSQL do Docker e as migrações aplicadas, `npm run build && npm start` e uma nota real criada, buscada e listada pela aplicação compilada, seguindo o roteiro do README (CA-27).

## Tarefas

Regra para todas: nunca escreva comentários em código nem em arquivos de configuração (regra do usuário). Sem segredos. Siga o TDD do padrão de testes onde há comportamento.

### T1 Spike: instala o Prisma, gera o cliente e prova o PGlite com a migração
- O quê: instala os pacotes, cria o modelo, a configuração e a migração inicial, liga a geração do cliente depois da instalação (`postinstall`) e prova que o Prisma 7.10.1 roda contra o PGlite com a migração aplicada.
- Onde: `package.json`, `package-lock.json`, `prisma.config.ts`, `prisma/schema.prisma`, `prisma/migrations/<data>_create_notes/migration.sql`, `prisma/migrations/migration_lock.toml`, `.gitignore`, `.prettierignore`, `.oxlintrc.json` (ignorar `src/generated/` e acrescentar `**/*.repository.ts` ao override do Nest), `tsconfig.json` só se o spike provar que precisa e sem afrouxar as opções estritas.
- Dev: Dev DB.
- Depende de: nada.
- Reaproveita: padrão do `vitest.config.ts` para o export default; `process.loadEnvFile` do Node para ler o `.env`.
- Atende: RN-01, RN-02, RN-05, RN-06, RN-18, RN-22; CA-01, CA-08, CA-09, CA-10, CA-25, CA-26.
- Detalhes: versões exatas `prisma@7.10.1` (dev), `@prisma/client@7.10.1` e `@prisma/adapter-pg@7.10.1` (prod), `@electric-sql/pglite` e `pglite-prisma-adapter` (dev), nunca a 8.0.0-rc. Modelo e scripts conforme o Desenho, com `postinstall` rodando `prisma generate` e `db:generate` para gerar à mão. Gerador `prisma-client` com saída em `src/generated/prisma`, ESM e imports `.js`. A prova do PGlite é um teste ou script descartável, não commitado, que cria o PGlite, aplica o `migration.sql`, grava e lê uma nota pelo cliente gerado. Provar também que o cliente gerado carrega a partir da saída compilada (`dist/`) e roda no Node 22.13 e no 26. Provar à mão, com um contêiner temporário `postgres:17` (removido ao fim), que `db:migrate:deploy` cria a tabela num banco vazio, que rodar de novo não muda nada e que `db:migrate:dev` com uma mudança de teste cria uma migração nova (descartada, não commitada). Medir o typecheck com o código gerado.
- Pronto quando: `npm ci` gera o cliente sozinho, sem `.env` e sem `DATABASE_URL`, e `npm ci && npm test` passa de primeira num clone limpo; os três workflows do CI seguem sem mudança e ficam verdes; o cliente gerado compila no `tsconfig.json` atual e no `nest build`; `src/generated/` fora do git, do lint e do formatador; `npm audit` sem vulnerabilidade alta ou crítica, resultado registrado; a tabela "Dependências avaliadas" completada com o que estava pendente; prova do PGlite e das migrações registrada. Se o PGlite, o adaptador ou o código gerado não passarem, PARE e avise a orchestrator, sem escolher outra estratégia.
- Teste: nenhum commitado (spike de configuração); a prova descartável é a evidência.
- Gate: `npm run typecheck && npm test && npm run lint && npm run format:check` e o gate de fase 0.
- Commit: `Build :rocket: [#19] Adiciona o Prisma com a migração inicial de notas`.
- Modelo: padrao.
- Status: feita. Commit 7dd9375. Spike aprovado: Prisma 7.10.1 com `@prisma/adapter-pg` 7.10.1 (produção) e `@electric-sql/pglite` 0.4.3 com `pglite-prisma-adapter` 0.7.2 (desenvolvimento); criar, buscar e listar com a migração real contra o PGlite passou; o cliente gerado compila no `tsconfig.json` estrito e no build; `db:migrate:deploy` e `db:migrate:dev` provados num PostgreSQL 17 temporário; o `postinstall` gera o cliente sem `DATABASE_URL`. Gate: typecheck, 179 testes, lint, format, build e `npm ci` limpo, todos com sucesso. Divergências menores do Desenho: o `prisma.config.ts` usa uma URL falsa só para a geração quando `DATABASE_URL` não existe; `migrate` sem `DATABASE_URL` tenta o localhost e falha; a migração inicial não tem `CREATE SCHEMA`.

### T2 Fixa o contrato do repositório de notas
- O quê: cria os tipos `Note`, `NewNote` e `NoteListOptions` e a classe abstrata `NotesRepository`, exatamente como no Desenho.
- Onde: `src/types/notes/Note.types.ts`, `src/types/notes/NewNote.types.ts`, `src/types/notes/NoteListOptions.types.ts`, `src/modules/notes/notes.repository.ts`.
- Dev: Dev DB.
- Depende de: T1.
- Reaproveita: padrão de tipos em `src/types/<domínio>/`.
- Atende: RN-07, RN-08, RN-17.
- Pronto quando: os quatro arquivos existem com as assinaturas do Desenho e compilam; o Dev Back é avisado do commit.
- Teste: nenhum (só tipos e classe abstrata).
- Gate: `npm run typecheck && npx oxlint --type-aware <arquivos> && npx prettier --check <arquivos>`.
- Commit: `Feat :sparkles: [#19] Define o contrato do repositório de notas`.
- Modelo: economico.
- Status: feita. Commit 3883ebd. Contrato (tipos e `NotesRepository`) conforme o Desenho; sem TDD por ser só tipos, como prevê a tarefa.

### T3 [P] Torna DATABASE_URL obrigatória, sem repetir o valor na mensagem
- O quê: valida `DATABASE_URL` na subida com mensagem que diz a regra e nunca o valor, e deixa a suíte com um endereço falso.
- Onde: `src/config/EnvironmentVariables.ts`, `src/config/validateEnvironment.test.ts`, `test/config.e2e.test.ts`, `.env.example`, `vitest.config.ts`.
- Dev: Dev DB.
- Depende de: T1.
- Reaproveita: padrão de validação e testes das variáveis existentes; `vi.stubEnv` do `test/config.e2e.test.ts`.
- Atende: RN-03, RN-04, RN-21; CA-02, CA-03, CA-04, CA-05, CA-29, CA-30.
- Detalhes: mensagens do Desenho. Casos: ausente, vazia, `mysql://`, `http://`, texto qualquer, `postgresql://` sem servidor; aceitos `postgresql://` e `postgres://`. O teste de não vazamento usa um valor inválido com uma senha falsa marcante (por exemplo `mysql://usuario:senha-falsa-marcante@servidor-x:5432/banco`) e confere que a mensagem não contém a senha, o usuário nem o servidor. `.env.example` ganha `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app`. O teste "sobe quando as variáveis são válidas" do e2e de configuração continua passando pelo endereço falso do `vitest.config.ts`, e ganha o caso "não sobe sem DATABASE_URL".
- Pronto quando: os casos acima passam; nenhum teste existente quebra; nenhuma mensagem repete o valor.
- Teste: unitário e e2e. Falha primeiro: "recusa DATABASE_URL ausente e explica o formato" e "não repete a senha de DATABASE_URL inválida".
- Gate: `npm run typecheck && npx vitest run src/config test/config.e2e.test.ts && npx oxlint --type-aware <arquivos> && npx prettier --check <arquivos>`.
- Commit: `Feat :sparkles: [#19] Adiciona DATABASE_URL obrigatória à configuração`.
- Modelo: padrao.
- Status: feita. Commit 01ed81c (Dev DB). `DATABASE_URL` obrigatória, mensagem sem repetir o valor. Vermelhos vistos: "recusa DATABASE_URL ausente (undefined) e explica o formato" e "não repete a senha, o usuário nem o servidor de DATABASE_URL inválida", os dois com "expected [Function] to throw an error". Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

### T4 Liga a conexão com o banco e o fechamento gracioso
- O quê: cria o `PrismaModule` global com a fábrica do cliente, registra-o no `AppModule`, fecha a conexão só depois das requisições em andamento e tira do log de erro os dados que o Prisma põe na mensagem.
- Onde: `src/common/database/prisma.module.ts`, `src/common/database/createPrismaClient.ts`, `src/app.module.ts`, `src/common/all-exceptions.filter.ts`, `test/database-shutdown.e2e.test.ts`, `test/database-errors.e2e.test.ts`.
- Dev: Dev DB.
- Depende de: T1, T3.
- Reaproveita: o padrão da requisição lenta com portões de `test/shutdown.e2e.test.ts`; `configureApp`; `ConfigService` tipado com `EnvironmentVariables`.
- Atende: RN-04, RN-15, RN-16, RN-23; CA-06, CA-07, CA-22, CA-29, CA-31.
- Detalhes: conforme o Desenho (token `PrismaClient`, sem `$connect` na subida, `OnApplicationShutdown` no módulo). Teste de fechamento: aplicação com o `PrismaModule` e um controller lento de teste, espiando `$disconnect` do cliente real (dublê só na fronteira); ao fechar com a requisição em andamento, a requisição termina com 200 e `$disconnect` só é chamado depois dela. Teste de erro: cliente real apontando para `postgresql://usuario:senha-falsa-marcante@127.0.0.1:1/banco` (porta local fechada, sem rede externa), uma consulta falha, e a mensagem e a pilha do erro, e o log do `AllExceptionsFilter` numa rota de teste que faz a consulta, não contêm a senha nem o endereço completo, com resposta 500 genérica. A aplicação sobe com o endereço falso (CA-07). Log de erro do Prisma conforme o Desenho: teste com uma rota de teste que dispara um erro do Prisma cuja mensagem traz um título, um conteúdo e uma senha marcantes (erro real da consulta ou instância da classe de erro do Prisma, dublê só na fronteira), capturando o log, que DEVE ter o nome e o código do erro e as linhas da pilha, e NÃO DEVE ter o título, o conteúdo, a senha nem o endereço; os testes de erro da #15 continuam passando.
- Pronto quando: os testes acima passam; a suíte existente continua verde. Se o erro do driver contiver a senha ou o endereço completo, PARE e avise a orchestrator, sem inventar um filtro por conta própria.
- Teste: e2e. Falha primeiro: "fecha a conexão com o banco só depois da requisição em andamento terminar" e "não registra no log os dados da requisição nem a senha de um erro do Prisma".
- Gate: `npm run typecheck && npx vitest run test/database-shutdown.e2e.test.ts test/database-errors.e2e.test.ts test/config.e2e.test.ts test/errors.e2e.test.ts && npx oxlint --type-aware <arquivos> && npx prettier --check <arquivos>`.
- Commit: `Feat :sparkles: [#19] Conecta ao banco e fecha a conexão no desligamento`.
- Modelo: padrao.
- Status: feita. Commit ddf06b6 (Dev DB). `PrismaModule` global, fechamento em `OnApplicationShutdown` e filtro de erros registrando só nome, código e linhas da pilha dos erros do Prisma. Vermelhos vistos: "não registra no log os dados da requisição nem a senha de um erro do Prisma" falhou porque o log trazia a mensagem inteira do erro (título, conteúdo e URL) em vez de só o código P2002; "responde 500 genérico sem a senha quando o banco não responde" falhou porque o log trazia "127.0.0.1:1" e o trecho de código da consulta. O e2e "fecha a conexão com o banco só depois da requisição em andamento terminar" prova a ordem ["requisição terminou", "conexão fechada"]. Conferido que a aplicação sobe sem banco e `/health` responde. Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

### T5 [P] Implementa o repositório real de notas e o banco de teste com PGlite
- O quê: cria o `PrismaNotesRepository` e o utilitário que monta um PGlite com as migrações do repositório, com testes do repositório real.
- Onde: `src/modules/notes/prisma-notes.repository.ts`, `src/modules/notes/prisma-notes.repository.test.ts`, `test/support/createTestDatabase.ts`, `test/support/notesRepositoryContractCases.ts`.
- Dev: Dev DB.
- Depende de: T1, T2.
- Reaproveita: prova descartável da T1; contrato da T2.
- Atende: RN-08, RN-09, RN-12, RN-17; CA-23, CA-24.
- Detalhes: cada teste cria o próprio banco em memória e o fecha ao fim. Os casos que só usam a interface `NotesRepository` ficam numa função compartilhada, `describeNotesRepositoryContract(name: string, createRepository: () => Promise<{ repository: NotesRepository; close: () => Promise<void> }>): void`, em `test/support/notesRepositoryContractCases.ts`, que a T7 roda também contra o repositório falso: criar devolve `Note` com UUID, `createdAt` e `updatedAt`; `content` nulo volta nulo; buscar existente; buscar inexistente devolve `null`; listar vazio; mais novas primeiro (criações separadas por alguns milissegundos); `limit` e `offset`, inclusive `offset` além do total. Só no teste do repositório real: o desempate por `id` quando duas notas têm o mesmo `createdAt`, inserindo as linhas com `createdAt` explícito pelo cliente de teste, porque `create` não deixa forçar o empate.
- Pronto quando: os testes passam sem banco externo e sem Docker; a função compartilhada está commitada e o Dev Back é avisado.
- Teste: integração (PGlite). Falha primeiro: "devolve null ao buscar uma nota que não existe" e "lista as notas das mais novas para as mais antigas".
- Gate: `npm run typecheck && npx vitest run src/modules/notes/prisma-notes.repository.test.ts && npx oxlint --type-aware <arquivos> && npx prettier --check <arquivos>`.
- Commit: `Feat :sparkles: [#19] Adiciona o repositório de notas com Prisma e testes no PGlite`.
- Modelo: padrao.
- Status: feita. Commit 33e026b (Dev DB). `PrismaNotesRepository`, banco de teste com PGlite e migrações reais, bateria compartilhada com 9 casos. Vermelho visto: "Cannot find module './prisma-notes.repository.js'". O `lib` ES2023 do `tsconfig.json` entrou no commit 9f76ba5 (ver Divergências da entrega). Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

### T6 [P] Cria o service, os DTOs e o controller de notas
- O quê: implementa as três rotas de notas com validação, conversão explícita para a saída, erro 404 e documentação, testando o service com o repositório falso.
- Onde: `src/modules/notes/notes.service.ts`, `src/modules/notes/notes.service.test.ts`, `src/modules/notes/notes.controller.ts`, `src/modules/notes/dto/create-note.dto.ts`, `src/modules/notes/dto/find-note-params.dto.ts`, `src/modules/notes/dto/list-notes-query.dto.ts`, `src/modules/notes/dto/note-responses.dto.ts`, `src/modules/notes/dto/create-note.dto.test.ts`, `src/modules/notes/dto/find-note-params.dto.test.ts`, `src/modules/notes/dto/list-notes-query.dto.test.ts`, `src/types/notes/NoteOutput.types.ts`, `src/types/notes/NoteList.types.ts`, `test/support/InMemoryNotesRepository.ts`.
- Dev: Dev Back.
- Depende de: T2 e a tarefa nova das rotas em `/api/v1`.
- Reaproveita: `src/modules/examples` (DTOs, mensagens em português, `limit` com padrão e máximo), `ApiStandardErrors`, `NotFoundException` com o filtro da #15.
- Atende: RN-07 a RN-14, RN-24; CA-12 a CA-21, CA-32.
- Detalhes: contrato, rotas e OpenAPI do Desenho. `title`: texto, não vazio, não só espaços, até 120, gravado sem aparar. `content`: opcional, ausente ou `null` viram `null`; quando texto, de 1 a 2000 e não só espaços. `id`: UUID (`IsUUID`). `limit` inteiro 1 a 100, padrão 10; `offset` inteiro de 0 a 2147483647, padrão 0. Toda regra com mensagem em português. Antes do código, testes de DTO com `plainToInstance` e `validateSync` para `CreateNoteDto`, `FindNoteParamsDto` e `ListNotesQueryDto`, cobrindo os limites de CA-16, CA-17, CA-19 e CA-20 e o texto de cada mensagem. O service converte campo a campo para `NoteOutput` (data em ISO 8601), nunca devolve a `Note`. O módulo não entra nesta tarefa.
- Pronto quando: os testes de DTO e do service passam com o repositório falso; typecheck e lint verdes.
- Teste: unitário. Falha primeiro: os testes de DTO (por exemplo "recusa content só com espaços com mensagem em português"), depois "lança 404 com Nota não encontrada quando a nota não existe" e "não devolve updatedAt na saída".
- Gate: `npm run typecheck && npx vitest run src/modules/notes && npx oxlint --type-aware <arquivos> && npx prettier --check <arquivos>`.
- Commit: `Feat :sparkles: [#19] Adiciona o service, os DTOs e o controller de notas`.
- Modelo: padrao.
- Status: feita. Commit 9f76ba5 (Dev Back). DTOs, service e controller. Vermelhos vistos: os testes dos DTOs e do service falharam com "Cannot find module './create-note.dto.js'", "'./find-note-params.dto.js'", "'./list-notes-query.dto.js'" e "'./notes.service.js'". Desvio menor: tipo `CreateNoteInput`. Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

### T7 Monta o módulo de notas e cobre as rotas de ponta a ponta
- O quê: cria o `NotesModule` com a ligação do repositório real, registra-o no `AppModule` e testa as rotas com o repositório falso.
- Onde: `src/modules/notes/notes.module.ts`, `src/app.module.ts`, `test/notes.e2e.test.ts`, `test/docs.e2e.test.ts` (só para incluir as rotas de notas), `test/in-memory-notes-repository.test.ts`.
- Dev: Dev Back.
- Depende de: T4, T5, T6 e a tarefa nova das rotas em `/api/v1`.
- Reaproveita: `test/examples.e2e.test.ts` e `test/docs.e2e.test.ts`; `overrideProvider(NotesRepository).useValue(new InMemoryNotesRepository())`.
- Atende: RN-07 a RN-14, RN-17, RN-24; CA-12 a CA-21, CA-23, CA-29, CA-32, CA-33.
- Detalhes: provider exatamente como no Desenho. Os e2e importam só o `NotesModule`, sem o `PrismaModule`. Os e2e montam a aplicação com a mesma configuração de prefixo e versão da tarefa nova e chamam `/api/v1/notes`. Cobrir todos os casos de CA-12 a CA-20 e CA-33, inclusive `content: null` explícito (201 com conteúdo nulo), conferindo as chaves exatas do corpo (`id`, `title`, `content`, `createdAt`). Na documentação, conferir as três rotas, os erros, o `format` de `id` e `createdAt`, o `nullable` de `content` e que o esquema de saída não tem `updatedAt`; o `test/docs.e2e.test.ts` também troca o `NotesRepository` com `overrideProvider`, para não depender do Prisma. O `test/in-memory-notes-repository.test.ts` roda a `describeNotesRepositoryContract` da T5 contra o `InMemoryNotesRepository`, provando que o falso se comporta como o real.
- Pronto quando: os e2e passam; a suíte inteira continua verde.
- Teste: e2e. Falha primeiro: "cria uma nota em /api/v1/notes e responde só com id, title, content e createdAt".
- Gate: `npm run typecheck && npx vitest run test/notes.e2e.test.ts test/docs.e2e.test.ts test/config.e2e.test.ts test/in-memory-notes-repository.test.ts && npx oxlint --type-aware <arquivos> && npx prettier --check <arquivos>`.
- Commit: `Feat :sparkles: [#19] Liga o módulo de notas à aplicação`.
- Modelo: padrao.
- Status: feita. Commit 2f7b85e (Dev Back). `NotesModule` ligado à aplicação; e2e completos das três rotas e da documentação; bateria compartilhada rodando também contra o repositório falso. Vermelhos vistos: `test/notes.e2e.test.ts` e `test/docs.e2e.test.ts` falharam com "Cannot find package '@/modules/notes/notes.module.js'". Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

### T8 [P] Documenta o banco, as migrações e o Docker no README
- O quê: escreve no README o bloco do banco (escolha e motivo, subir o PostgreSQL 17 com `docker run`, copiar o `.env.example`, aplicar migrações, subir a aplicação, aviso de que não há "desfazer"), atualiza a instalação (o `npm ci` já gera o cliente; `db:generate` para gerar de novo depois de mudar o modelo), a tabela de comandos e de variáveis, a seção do CI (a geração acontece na instalação) e a lista de arquivos do Nest no padrão de código.
- Onde: `README.md` (só esses blocos).
- Dev: Dev DB.
- Depende de: T1, T3, T4.
- Reaproveita: seções atuais do README.
- Atende: RN-01, RN-05, RN-06, RN-12, RN-18, RN-19, RN-20, RN-21; CA-01, CA-11, CA-25, CA-27, CA-28 (variável).
- Detalhes: `docker run` com `postgres:17`, usuário, senha, porta e banco iguais ao `.env.example`. Usar `/api/v1/notes` nos exemplos de chamada. Explicar que os testes não precisam do banco e que a lista de notas acabou quando vêm menos notas que o `limit`.
- Pronto quando: seguir o bloco do zero, num clone limpo com Docker, sobe a aplicação ligada ao banco.
- Teste: nenhum (documentação); conferência dos comandos contra o `package.json`.
- Gate: `npm run typecheck && npx prettier --check README.md`.
- Commit: `Docs :bulb: [#19] Explica como subir o banco e rodar as migrações`.
- Modelo: economico.
- Status: feita. Commit 1dee44b (Dev DB). README do banco, conferido à mão com `docker run` e `migrate deploy`. Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

### T9 Documenta como criar um domínio novo com acesso a dados
- O quê: acrescenta ao README a seção "Criar um domínio novo com acesso a dados", passo a passo com notas como modelo.
- Onde: `README.md` (só a seção nova, depois do bloco da T8).
- Dev: Dev Back.
- Depende de: T7, T8 (commit da T8 antes, porque o README é compartilhado; ler o arquivo de novo antes de editar).
- Reaproveita: o domínio de notas.
- Atende: RN-20; CA-28.
- Detalhes: as rotas do domínio novo ficam em `/api/v1/<domínio>` pelo padrão global, sem repetir o prefixo no controller. Modelo no `schema.prisma`, `db:migrate:dev -- --name`, `db:generate`, tipos em `src/types/<domínio>/`, classe abstrata do repositório, repositório Prisma, módulo com a ligação do provider, DTOs de entrada e de saída com conversão explícita, OpenAPI, testes do service com repositório falso, e2e com `overrideProvider`, teste do repositório real com o PGlite.
- Pronto quando: os passos citam arquivos e comandos que existem.
- Teste: nenhum (documentação).
- Gate: `npm run typecheck && npx prettier --check README.md`.
- Commit: `Docs :bulb: [#19] Explica como criar um domínio novo com banco`.
- Modelo: economico.
- Status: feita. Commit 1271ec1 (Dev Back). README de domínio novo com banco. Gate da branch: 307 testes, typecheck, lint, format e build com sucesso.

## Divergências da entrega

- O `tsconfig.json` ganhou `lib: ["ES2023"]`, para o `toSorted` da T5 exigido pelo lint, e o apelido `@test/*`, para os testes em `src` usarem o repositório falso de `test/support`. Os dois entraram no commit 9f76ba5. A T1 previa mexer no `tsconfig.json` só se o spike exigisse; nenhuma opção estrita foi afrouxada.

## Ajustes da revisão

Todos aprovados. Revisão: rev e rev-2 aprovaram sem achado que bloqueie; o QA validou com PostgreSQL real e no navegador. Gate de fase na ponta (9c135b4): 310 testes, typecheck, lint, format, build e `npm audit` com 0, todos com sucesso; Node 26 conferido pelo rev.

- 70faea9: tira da migração inicial os comentários gerados pelo Prisma. Quem já tinha aplicado a migração num banco local precisa recriar esse banco; nenhum ambiente real foi afetado.
- 5f2b4a1: os imports do teste do repositório de notas passam a usar o apelido `@test/*`.
- 05c4aea: o cliente de teste do banco fora do ar é criado e fechado a cada teste.
- f026460: o desempate por `id` e a ordem ao paginar entram na bateria compartilhada, com `insertNote` nos dois repositórios. Vermelho visto: "TypeError: repository.insertAt is not a function".
- aa626ea: o e2e do `offset` confere quais notas vieram.
- 9c135b4: o caso de paginação do desempate passa a falhar quando a ordem é invertida.

## Exceção à regra de comentários

Decisão do usuário (2026-12-22): o `prisma/migrations/migration_lock.toml` pode manter a linha de comentário "Please do not edit" que o Prisma gera e reescreve a cada migração. É a única exceção à RN-22; nenhum outro arquivo tem exceção.

## Dúvidas

Nenhuma de regra de negócio. Decisões registradas em 2026-12-21:

- A aplicação sobe com o banco fora do ar, e só as rotas que usam o banco respondem 500 (RN-16). Decidido pelo usuário.
- O cliente do Prisma é gerado automaticamente depois da instalação, com `db:generate` mantido (RN-18). Decidido pelo usuário.
- Título, conteúdo, listagem, 404, 400 e saída (RN-10 a RN-13, RN-08). Decididos pelo product-owner.
- Log sem dados de erro do Prisma (RN-23), testes de DTO e mensagens em português (RN-24) e detalhes do OpenAPI: pedidos do Dev Back aceitos pela orchestrator.
- Manter os `overrides` do Prisma que zeram as vulnerabilidades da CLI de desenvolvimento: decidido pelo usuário, registrado em "Dependências avaliadas".

O risco do `pglite-prisma-adapter` com o Prisma 7.10.1 foi resolvido pelo spike (T1).
