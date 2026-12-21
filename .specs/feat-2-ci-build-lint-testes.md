# Adicionar build, lint e testes rodando no CI a cada pull request

> Status: implementada
> Tipo: funcionalidade
> Tamanho: grande
> Branch: feat/2-ci-build-lint-testes
> Criada em: 2026-12-20

Issue: #2

## Objetivo

Hoje o projeto não tem build, lint nem testes, e nada é conferido antes do merge. Esta tarefa cria os três comandos para rodar na máquina de quem desenvolve, um teste de exemplo que prova que a suíte funciona e uma verificação automática (CI) que roda os três a cada pull request e a cada push na main, mostrando verde quando tudo passa e vermelho, com o motivo, quando algo quebra. O README passa a explicar como rodar tudo localmente.

## Regras

- RN-01: O projeto usa TypeScript, com ESLint para o lint e Vitest para os testes. Fonte: usuário.
- RN-02: Existem três comandos, um de build, um de lint e um de testes, e cada um roda na máquina de quem desenvolve. Fonte: issue #2.
- RN-03: Há pelo menos um teste de exemplo que passa, escrito antes do código (visto falhar primeiro). Fonte: issue #2 e padrão de testes.
- RN-04: O CI roda build, lint e testes em todo pull request aberto ou atualizado e em todo push na main. Fonte: usuário.
- RN-05: Se qualquer uma das três etapas falhar, a checagem fica vermelha e o resultado mostra qual etapa falhou e por quê. Com tudo certo, fica verde. Fonte: issue #2.
- RN-06: O CI usa exatamente os mesmos comandos que rodam na máquina de quem desenvolve, instalando as dependências a partir do arquivo de travamento de versões. Fonte: Product Owner.
- RN-07: O CI usa a versão LTS atual do Node. Em 2026-12-20, a LTS ativa é a 26 (LTS desde 2026-10-28; a 24 e a 22 estão em manutenção). A versão fica registrada no projeto para o CI e para quem desenvolve lerem do mesmo lugar. Fonte: usuário, conferido no calendário oficial do Node.
- RN-08: O projeto continua funcionando na máquina de quem desenvolve com Node 22 (a versão mínima aceita é a 22.13, exigida pelas ferramentas escolhidas). Fonte: usuário (confirmou CI no 26 e mínimo local 22.13).
- RN-09: Toda dependência nova passa pelo roteiro "Dependência nova" do padrão de segurança, com o resultado registrado aqui, e o arquivo de travamento de versões fica no repositório. Fonte: Product Owner.
- RN-10: O README é novo e traz uma seção que explica como rodar build, lint e testes localmente. Fonte: usuário.
- RN-11: Sem comentários no código e nos arquivos de configuração, sem segredos e sem lógica de negócio. Fonte: padrão de código e Product Owner.
- RN-12: As três checagens do CI (Build, Lint e Testes) rodam sempre, de forma independente e em paralelo, e uma falha em uma não impede as outras, para que todos os motivos apareçam de uma vez. Dentro da checagem Lint, se a conferência de tipos falhar, o lint é pulado. Fonte: usuário (substitui a regra anterior, em que as etapas seguintes à que falhou eram puladas).
- RN-13: O CI também confere os tipos de todo o código, inclusive dos testes, dentro da checagem Lint e antes do lint, igual ao comando que o README manda rodar localmente. Fonte: usuário (sugestão do Reviewer aprovada; posição junto com o lint decidida pelo usuário).
- RN-14: Em um pull request, quando chega um commit novo, a execução anterior do CI que ainda está rodando é cancelada. Na main nada é cancelado: cada commit fica com o próprio resultado. Toda execução tem um limite de tempo. Fonte: usuário (sugestões do Reviewer aprovadas).
- RN-15: A configuração do lint usa a forma atual recomendada pela ferramenta, sem mudar nenhuma regra nem o resultado do lint. Fonte: usuário (sugestão do Reviewer aprovada).
- RN-16: A descrição do projeto não aponta para um arquivo de entrada que não existe. Fonte: usuário (sugestão do Reviewer aprovada, incluída mesmo estando fora do escopo original).
- RN-17: O CI é dividido em três checagens, cada uma com nome próprio no pull request: Build, Lint (conferência de tipos seguida do lint) e Testes. Fonte: usuário.

## Critérios de aceite

- CA-01: QUANDO quem desenvolve, com as dependências instaladas, roda o comando de build ENTÃO o sistema DEVE compilar o código sem erro e gerar a saída na pasta de saída, que não vai para o repositório. Cobre RN-01, RN-02.
- CA-02: QUANDO quem desenvolve roda o comando de lint num código sem problemas ENTÃO o sistema DEVE terminar com sucesso, sem erros. Cobre RN-01, RN-02.
- CA-03: QUANDO o código tem um problema que o lint reconhece (por exemplo, um tipo genérico demais proibido pelas regras recomendadas) ENTÃO o comando de lint DEVE terminar com falha e apontar o arquivo e a linha. Cobre RN-02, RN-05.
- CA-04: QUANDO quem desenvolve roda o comando de testes ENTÃO o sistema DEVE rodar a suíte uma vez, sem ficar observando arquivos, e mostrar o teste de exemplo passando. Cobre RN-02, RN-03.
- CA-05: QUANDO um teste falha ENTÃO o comando de testes DEVE terminar com falha e mostrar qual teste falhou e o valor esperado e o recebido. Cobre RN-02, RN-05.
- CA-06: QUANDO o código tem erro de tipo ENTÃO o comando de build DEVE terminar com falha e mostrar o arquivo e a linha do erro. Cobre RN-02, RN-05.
- CA-07: QUANDO um pull request é aberto, atualizado com novo commit ou reaberto, para qualquer branch ENTÃO o CI DEVE rodar as três checagens, Build, Lint (com a conferência de tipos) e Testes, cada uma com a própria instalação das dependências. Cobre RN-04, RN-13, RN-17.
- CA-08: QUANDO há um push na main (inclusive o merge de um pull request) ENTÃO o CI DEVE rodar as três checagens, Build, Lint (com a conferência de tipos) e Testes. Cobre RN-04, RN-13, RN-17.
- CA-09: QUANDO há push numa branch que não é a main e sem pull request aberto ENTÃO o CI NÃO DEVE rodar. Cobre RN-04.
- CA-10: QUANDO build, conferência de tipos, lint e testes passam no CI ENTÃO as três checagens, Build, Lint e Testes, DEVEM aparecer verdes, cada uma com o próprio nome, no pull request. Cobre RN-05, RN-17.
- CA-11: QUANDO algo quebra em uma das checagens do CI ENTÃO só essa checagem DEVE aparecer vermelha, com a etapa que falhou e a mensagem de erro visíveis, e as outras DEVEM rodar até o fim e mostrar o próprio resultado; dentro da checagem Lint, se a conferência de tipos falhar, o lint DEVE aparecer como pulado. Cobre RN-05, RN-12, RN-17.
- CA-12: QUANDO o CI instala as dependências ENTÃO ele DEVE usar a instalação limpa a partir do arquivo de travamento, falhando se o arquivo estiver desatualizado em relação à lista de dependências. Cobre RN-06, RN-09.
- CA-13: QUANDO o CI roda ENTÃO ele DEVE usar a versão do Node registrada no projeto (26). Cobre RN-07.
- CA-14: QUANDO quem desenvolve usa Node 22.13 ou mais novo ENTÃO os três comandos DEVEM rodar sem erro. Cobre RN-08.
- CA-15: QUANDO alguém lê o README ENTÃO ele DEVE encontrar a versão do Node esperada, como instalar as dependências e como rodar build, lint e testes, com o que cada comando faz. Cobre RN-10.
- CA-16: QUANDO se procura no código e nos arquivos de configuração novos ENTÃO não DEVE haver comentários, segredos nem valores de ambiente reais. Cobre RN-11.
- CA-17: QUANDO há um erro de tipo dentro de um arquivo de teste ENTÃO a checagem Lint DEVE ficar vermelha, com a etapa de conferência de tipos marcada como falha e mostrando o arquivo e a linha do erro. Cobre RN-05, RN-13.
- CA-18: QUANDO chega um commit novo num pull request cujo CI ainda está rodando ENTÃO as execuções anteriores daquele pull request DEVEM ser canceladas e só as novas devem seguir, sem que uma checagem cancele as outras. Cobre RN-14.
- CA-19: QUANDO uma execução do CI passa do limite de tempo ENTÃO ela DEVE ser interrompida e aparecer como falha. Cobre RN-14.
- CA-20: QUANDO a configuração do lint é trocada para a forma atual ENTÃO o lint DEVE continuar passando no código atual e continuar falhando com um tipo genérico demais proibido, como em CA-02 e CA-03. Cobre RN-15.
- CA-21: QUANDO se lê a descrição do projeto ENTÃO ela NÃO DEVE apontar para um arquivo de entrada inexistente, e instalação, build, lint e testes DEVEM continuar funcionando. Cobre RN-16.
- CA-22: QUANDO chegam dois pushes seguidos na main ENTÃO o CI do primeiro NÃO DEVE ser cancelado, e cada commit DEVE ficar com o próprio resultado. Cobre RN-14.
- CA-23: QUANDO alguém lê a seção do CI no README ENTÃO ela DEVE descrever as três checagens (Build, Lint com a conferência de tipos e Testes), que rodam de forma independente, e os comandos de cada uma. Cobre RN-10, RN-17.

## Critérios de sucesso

- O pull request desta tarefa mostra as três checagens do CI verdes, Build, Lint e Testes, cada uma com o próprio nome.
- Ficou provado, em um pull request separado e descartável, que um teste quebrado deixa só a checagem Testes vermelha, com o motivo visível, enquanto Build e Lint ficam verdes (ver T14).
- Depois do merge, o push na main dispara o CI e ele fica verde. Este ponto só pode ser conferido após o merge.
- Quem clona o projeto consegue, só seguindo o README, instalar e rodar os três comandos com sucesso.

## Fora do escopo

- Deploy ou entrega contínua (CD): não foi pedido.
- Cobertura mínima de testes: não foi pedida.
- Proteção de branch (exigir a checagem verde para o merge): é configuração do repositório no GitHub, fora do código.
- Lógica de negócio: o código de exemplo existe só para o teste de exemplo.
- Formatador (Prettier ou similar) e checagem de formatação: a issue não pede, o projeto não tem formatador hoje e adicioná-lo agora seria dependência sem necessidade (padrão de segurança, item 4). Por isso, o gate das tarefas não tem checagem de formatação. Por decisão do usuário, vira uma issue separada.
- Rodar o CI em várias versões do Node ao mesmo tempo: não foi pedido; o usuário confirmou só o 26 no CI.

## Desenho

- Contrato fixado por esta especificação, para todas as tarefas: os comandos são `npm run build`, `npm run typecheck`, `npm run lint` e `npm test`; a versão do Node fica em `.nvmrc` com `26`; `engines.node` no `package.json` é `>=22.13.0`; a instalação é `npm ci`. O README (T6) e o workflow (T5) usam só esses nomes, por isso podem rodar em paralelo com as demais.
- Ferramentas: TypeScript compila de `src/` para `dist/` (já ignorada no `.gitignore`), sem levar os arquivos de teste para `dist/`; o typecheck confere todos os arquivos, inclusive os testes, sem gerar saída. ESLint usa configuração plana com as regras recomendadas do ESLint e do typescript-eslint, ignorando `dist/`, montada com `defineConfig` de `eslint/config` (o `tseslint.config(...)` está obsoleto no typescript-eslint 8.76). Vitest roda em modo único (`vitest run`).
- CI: três workflows do GitHub Actions, que substituem o `ci.yml` único: `Build` (`npm run build`), `Lint` (`npm run typecheck` e depois `npm run lint`) e `Testes` (`npm test`). Cada um tem gatilhos `pull_request` (todas as branches) e `push` na `main`, `permissions: contents: read`, um job em `ubuntu-latest` com os passos: baixar o código, preparar o Node lendo o `.nvmrc` com cache do npm, `npm ci` e o comando dele, cada passo com nome próprio, e `timeout-minutes: 15`. Os três rodam em paralelo e de forma independente: a falha de um não cancela nem pula os outros (RN-12). Dentro do Lint, se o typecheck falhar, o passo de lint fica pulado. O typecheck entrou depois da revisão, porque o build deixa os testes de fora e o Vitest não confere tipos, então um erro de tipo num teste passava no CI. Cada workflow tem `concurrency` com grupo que inclui o nome do workflow e o número do pull request (ou a ref, fora de pull request), para que uma checagem não cancele as outras, e `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`, que cancela só em pull request; na main cada commit fica com o próprio resultado.
- Instalação no CI: a dependência já existente `@felipe-sant/claude-kit` não tem script de instalação que rode como dependência (só `prepare`, que vale para o próprio pacote dele), então o `npm ci` no CI não executa nada além de instalar.
- Typecheck: medido em cerca de 1 s com o esqueleto. Não é `Typecheck lento`, então fica no gate de cada tarefa.

## Plano de execução

- Fase 1 (sequencial): T1. Dono único do `package.json` e do `package-lock.json`, para que nenhuma outra tarefa mexa neles.
- Gate de fase 1: `npm ci` e `git diff --exit-code package-lock.json` sem diferença.
- Fase 2 (paralelo): T2 [P], T3 [P], T5 [P], T6 [P]. Cada uma mexe só nos próprios arquivos. T6 (Dev Doc) pode começar já na Fase 1, porque depende só do contrato do Desenho.
- Fase 3 (sequencial): T4, depois de T2 e T3.
- Gate de fase 2 e 3 (uma vez, antes do reviewer): `npm ci && npm run build && npm run typecheck && npm run lint && npm test`, todos com sucesso.
- Fase 4 (sequencial): T7, depois de T4, T5 e T6 commitadas e da branch enviada com o pull request aberto.
- Gate de fase 4: checagem do CI verde no pull request principal e prova do vermelho registrada a partir do pull request descartável, já fechado.
- Fase 5 (mudanças da revisão, aprovadas pelo usuário): T8 [P], T9 [P] e T11 [P] ao mesmo tempo, cada uma em arquivos diferentes; T10 só depois do commit da T8, porque as duas mexem no workflow.
- Gate de fase 5 (uma vez, antes do reviewer): `npm ci && npm run typecheck && npm run build && npm run lint && npm test`, todos com sucesso; depois, o envio da branch e a checagem do CI verde de novo no pull request #5, com a etapa Typecheck aparecendo.
- Fase 6 (CI em três checagens, aprovada pelo usuário): T12 [P] (Dev Ops) e T13 [P] (Dev Doc) ao mesmo tempo, em arquivos diferentes; T14 só depois das duas commitadas e da branch enviada pelo Dev Ops.
- Gate de fase 6 (uma vez, antes do reviewer): `npm ci && npm run build && npm run typecheck && npm run lint && npm test`, todos com sucesso; depois, a prova da T14 no GitHub.

## Tarefas

### T1 Instala as ferramentas e fixa os comandos e a versão do Node
- O quê: adiciona as dependências de desenvolvimento, os scripts `build`, `typecheck`, `lint` e `test`, o `.nvmrc` e o `engines`, e atualiza o arquivo de travamento.
- Onde: `package.json`, `package-lock.json`, `.nvmrc`.
- Dev: Dev Ops.
- Depende de: nada.
- Reaproveita: `package.json` e `package-lock.json` atuais (mantém `@felipe-sant/claude-kit`); `.gitignore` já ignora `node_modules/` e `dist/`.
- Atende: RN-01, RN-02, RN-06, RN-07, RN-08, RN-09; CA-12, CA-13, CA-14.
- Detalhes: `typescript@~6.0` (hoje 6.0.3; NÃO usar a `latest` 7.x, que o typescript-eslint 8.76 não aceita: ele exige TypeScript abaixo de 6.1.0), `eslint@^10`, `@eslint/js@^10`, `typescript-eslint@^8`, `vitest@^5`. `@types/node` e `globals` não são necessários para o exemplo; só entram se o código precisar, e então `@types/node` segue a major do Node mínimo aceito (22). Scripts: `build` = `tsc -p tsconfig.build.json`, `typecheck` = `tsc --noEmit`, `lint` = `eslint .`, `test` = `vitest run`. `"type": "module"` no `package.json`. `.nvmrc` com `26`. `engines.node` = `>=22.13.0`. Instala com `npm install -D`, nunca editando o lock à mão.
- Dependência nova (roteiro do padrão de segurança, conferido em 2026-12-20; `npm audit` com 0 vulnerabilidades na instalação de teste):
  - typescript 6.0.3: mantido (publicação em 2026-12), sem avisos, compatível com typescript-eslint só na linha 6.0, vale o peso (é a linguagem escolhida).
  - eslint 10.17.0: mantido, sem avisos, Node `^20.19 || ^22.13 || >=24`, vale o peso (lint pedido na issue).
  - @eslint/js 10.0.1: mantido, sem avisos, mesma faixa de Node do eslint, vale o peso (regras recomendadas oficiais).
  - typescript-eslint 8.76.0: mantido (publicação em 2026-12-20), sem avisos, aceita eslint 8 a 10 e TypeScript de 4.8.4 até abaixo de 6.1.0, vale o peso (lint de TypeScript).
  - vitest 5.1.2: mantido, sem avisos, Node `^22.12 || ^24 || >=26`, vale o peso (testes escolhidos pelo usuário).
- Pronto quando: `npm ci` instala sem erro e sem mudar o lock; `npm audit` sem vulnerabilidade alta ou crítica; os quatro scripts existem com os nomes do contrato.
- Teste: nenhum (configuração sem comportamento).
- Gate: `npm ci && git diff --exit-code package-lock.json`. O typecheck e o lint ainda não têm o que conferir; entram a partir de T2 e T3.
- Commit: `Build :rocket: [#2] Adiciona TypeScript, ESLint e Vitest com os scripts do projeto`.
- Modelo: padrao.
- Status: feita. Commit 76cea50. Gate: `npm ci` sem erro, lock sem diferença, `npm audit` com 0 vulnerabilidades. Versões: typescript 6.0.x, eslint 10.17, @eslint/js 10, typescript-eslint 8.76, vitest 5.1.2.

### T2 [P] Configura o TypeScript
- O quê: cria a configuração de compilação, com saída em `dist/` sem os testes, e a de typecheck, que confere tudo.
- Onde: `tsconfig.json`, `tsconfig.build.json`.
- Dev: Dev Ops.
- Depende de: T1.
- Reaproveita: nada.
- Atende: RN-01, RN-02; CA-01, CA-06.
- Detalhes: modo estrito, `module` e `moduleResolution` `nodenext`, alvo compatível com Node 22. O TypeScript 6 exige `rootDir` explícito (sem ele, erro TS5011, visto na instalação de teste); declare `rootDir` `src` e `outDir` `dist`, e `types` explícito. O `tsconfig.build.json` estende o principal e exclui `src/**/*.test.ts`.
- Pronto quando: com um arquivo qualquer em `src/`, `npm run build` gera `dist/` sem arquivos de teste e `npm run typecheck` passa; um erro de tipo proposital faz os dois falharem com arquivo e linha (conferido e desfeito, sem commit).
- Teste: nenhum (configuração).
- Gate: `npm run typecheck && npm run build`.
- Commit: `Build :rocket: [#2] Adiciona a configuração do TypeScript`.
- Modelo: economico.
- Status: feita. Commit ade869e. Gate: o build gera `dist/` sem os testes; um erro de tipo proposital fez o build falhar com arquivo e linha (arquivo temporário, desfeito). Gate de fase passou.

### T3 [P] Configura o ESLint
- O quê: cria a configuração plana do ESLint com as regras recomendadas do ESLint e do typescript-eslint, ignorando `dist/`.
- Onde: `eslint.config.js`.
- Dev: Dev Ops.
- Depende de: T1.
- Reaproveita: nada.
- Atende: RN-01, RN-02, RN-11; CA-02, CA-03.
- Pronto quando: `npm run lint` passa; um `any` explícito proposital em `src/` faz o lint falhar com arquivo e linha (conferido e desfeito, sem commit); `dist/` é ignorada.
- Teste: nenhum (configuração).
- Gate: `npm run lint`.
- Commit: `Build :rocket: [#2] Adiciona a configuração do ESLint`.
- Modelo: economico.
- Status: feita. Commit b7b6b20. Gate: um `any` proposital fez o lint falhar pela regra `no-explicit-any` (desfeito). Gate de fase passou.

### T4 Adiciona o teste de exemplo e o código que ele cobre
- O quê: cria uma função pura e mínima de exemplo e o teste dela, escrito primeiro e visto falhar.
- Onde: `src/` (um arquivo de código e um `*.test.ts` ao lado).
- Dev: Dev Ops.
- Depende de: T2, T3 (o gate usa as duas configurações).
- Reaproveita: nada.
- Atende: RN-03, RN-11; CA-04, CA-05.
- Pronto quando: o teste falha antes da implementação pelo motivo certo (função inexistente ou resultado errado) e passa depois; `dist/` gerada pelo build não contém o teste.
- Teste: unitário. Primeiro a falhar: o teste da função de exemplo com uma entrada e a saída esperada. Sem comentários no código.
- Gate: `npm run typecheck && npm test && npm run lint && npm run build`.
- Commit: `Test :test_tube: [#2] Adiciona teste de exemplo da suíte`.
- Modelo: economico.
- Status: feita. Commit c712b66. Gate: TDD, o teste falhou primeiro com "Cannot find module './saudacao.js'" e depois passou (1 teste). Gate de fase (`npm ci`, build, typecheck, lint e testes) passou.

### T5 [P] Cria o workflow de CI
- O quê: cria o workflow do GitHub Actions que roda instalação, build, lint e testes em pull request e em push na main.
- Onde: `.github/workflows/ci.yml` (pasta nova; não mexe em `CONTRIBUTING.md` nem nos templates).
- Dev: Dev Ops.
- Depende de: T1 (lê `.nvmrc` e os scripts).
- Reaproveita: os scripts de T1; `actions/checkout@v7` e `actions/setup-node@v7` (versões atuais, com `node-version-file: .nvmrc` e `cache: npm`).
- Atende: RN-04, RN-05, RN-06, RN-07, RN-11, RN-12; CA-07, CA-08, CA-09, CA-10, CA-11, CA-12, CA-13, CA-16.
- Detalhes: gatilhos `pull_request` e `push` com `branches: [main]`; passos nomeados `Instala as dependências` (`npm ci`), `Build`, `Lint` e `Testes`; permissões mínimas (`contents: read`); sem segredos; sem comentários no YAML.
- Pronto quando: o arquivo é YAML válido, usa só os scripts do contrato e os gatilhos acima.
- Teste: nenhum localmente; a prova é T7.
- Gate: `npm run typecheck && npm run lint` quando T2 e T3 já estiverem commitadas, e conferência do arquivo contra os critérios (gatilhos, passos nomeados, `.nvmrc`, `npm ci`). Não adicionar ferramenta nova só para validar o YAML.
- Commit: `Chore :see_no_evil: [#2] Adiciona o CI com build, lint e testes`.
- Modelo: padrao.
- Observação: o `ci.yml` único é substituído por três workflows na T12, por decisão do usuário.
- Status: feita. Commit 4745b8d. Gate: workflow conferido contra os critérios (gatilhos, passos nomeados, `.nvmrc`, `npm ci`); a prova real do CI fica na T7. Gate de fase passou.

### T6 [P] Cria o README com como rodar build, lint e testes
- O quê: cria um README novo com apresentação curta do template e uma seção de como rodar localmente.
- Onde: `README.md` (arquivo novo na worktree; o README sem commit da pasta principal não entra).
- Dev: Dev Doc. O Dev Ops não edita o README.
- Depende de: nada (usa o contrato do Desenho).
- Reaproveita: o contrato de comandos e a versão do Node do Desenho; o padrão de branches e commits já está em `.github/CONTRIBUTING.md`, então o README pode apontar para ele em vez de repetir.
- Atende: RN-10; CA-15.
- Detalhes: versão do Node (26 recomendada, via `.nvmrc`; mínimo 22.13), `npm ci`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, o que cada um faz e que o CI roda os mesmos comandos em todo pull request e push na main.
- Pronto quando: os comandos do README batem com os scripts do `package.json` depois de T1 (conferir antes do commit, se T1 já estiver commitada).
- Teste: nenhum (documentação).
- Gate: conferência dos nomes dos comandos contra o `package.json`.
- Commit: `Docs :bulb: [#2] Adiciona README com como rodar build, lint e testes`.
- Modelo: economico.
- Status: feita. Commit df1457f. Gate: os comandos do README (`npm ci`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`) batem com os scripts do `package.json` do commit 76cea50, conferido pelo sdd.

### T7 Prova o verde e o vermelho do CI no pull request
- O quê: confirma no pull request principal que o CI fica verde com tudo certo e, em um pull request separado e descartável, que ele fica vermelho, com a etapa que falhou visível, quando algo quebra.
- Onde: pull request da branch `feat/2-ci-build-lint-testes` (verde) e um pull request de uma branch descartável criada a partir dela (vermelho). Decisão do usuário.
- Dev: Dev Ops.
- Depende de: T4, T5, T6 commitadas, branch enviada e pull request aberto (envio e abertura só com autorização do usuário).
- Reaproveita: o teste de exemplo de T4.
- Atende: RN-04, RN-05, RN-12; CA-07, CA-10, CA-11.
- Pronto quando: a execução do CI no pull request principal aparece verde com as etapas nomeadas; no pull request descartável, um commit com o teste de exemplo quebrado deixa a checagem vermelha com a etapa `Testes` marcada como falha e a mensagem do teste visível; o pull request descartável é fechado sem merge e a branch descartável é apagada; o link da execução vermelha fica registrado no pull request principal. A branch principal não recebe o commit quebrado.
- Teste: e2e manual no GitHub.
- Gate: checagem verde no último commit do pull request principal e pull request descartável fechado.
- Modelo: padrao.
- Status: feita. Pull request principal #5 (rascunho): https://github.com/felipe-sant/web-service-template/pull/5. Execução verde: https://github.com/felipe-sant/web-service-template/actions/runs/50699424871. Execução vermelha no pull request descartável #6, fechado sem merge: https://github.com/felipe-sant/web-service-template/actions/runs/50699539331 (Instala as dependências, Build e Lint passaram; Testes falhou com o motivo visível). Branch descartável apagada, local e remota.


### T8 [P] Adiciona a etapa Typecheck no CI
- O quê: acrescenta ao workflow a etapa `Typecheck` (`npm run typecheck`) depois da instalação e antes do Build.
- Onde: `.github/workflows/ci.yml`.
- Dev: Dev Ops.
- Depende de: nada (T5 já commitada).
- Reaproveita: o script `typecheck` de T1 e o workflow de T5.
- Atende: RN-05, RN-13; CA-07, CA-08, CA-10, CA-11, CA-17.
- Pronto quando: o workflow tem o passo nomeado `Typecheck` entre `Instala as dependências` e `Build`; localmente, um erro de tipo proposital num arquivo de teste faz `npm run typecheck` falhar com arquivo e linha e `npm run build` passar, provando a lacuna (conferido e desfeito, sem commit). A prova no CI fica no gate de fase 5.
- Teste: nenhum automatizado (configuração); a prova é a conferência local acima.
- Gate: `npm run typecheck && npm run lint` e conferência do passo no arquivo.
- Commit: `Chore :see_no_evil: [#2] Adiciona a etapa de typecheck no CI`.
- Modelo: economico.
- Observação: o passo de typecheck passa para dentro do workflow Lint na T12.
- Status: feita. Commit ffadd26. Gate: erro de tipo proposital num arquivo de teste falhou no typecheck (TS2322, com arquivo e linha) com o build passando (desfeito). Gate de fase 5 passou; CI verde no pull request #5 com a etapa Typecheck: https://github.com/felipe-sant/web-service-template/actions/runs/50699872932.

### T9 [P] Troca a configuração do ESLint para defineConfig
- O quê: troca `tseslint.config(...)` por `defineConfig` de `eslint/config`, mantendo as mesmas regras e o mesmo `ignores`.
- Onde: `eslint.config.js`.
- Dev: Dev Ops.
- Depende de: nada.
- Reaproveita: a configuração de T3.
- Atende: RN-15; CA-02, CA-03, CA-20.
- Pronto quando: `npm run lint` passa no código atual; um `any` explícito proposital em `src/` falha pela regra `no-explicit-any` com arquivo e linha (conferido e desfeito, sem commit); `dist/` continua ignorada; nenhuma dependência nova (o `eslint/config` vem do `eslint` já instalado).
- Teste: nenhum automatizado (configuração); a prova é a conferência acima.
- Gate: `npm run typecheck && npm run lint`.
- Commit: `Refactor :recycle: [#2] Troca a configuração do ESLint para defineConfig`.
- Modelo: economico.
- Observação: o Reviewer notou que a mensagem do commit ("Troca a configuração do ESLint obsoleta por defineConfig") difere da prevista aqui, mas segue o padrão de commits.
- Status: feita. Commit 287a5af. Gate: lint com `defineConfig` continua falhando no `any` proposital (desfeito) e passa no código atual. Gate de fase 5 passou.

### T10 Adiciona cancelamento de execuções antigas e limite de tempo ao CI
- O quê: acrescenta ao workflow `concurrency` com `cancel-in-progress`, agrupando pelo pull request ou, sem pull request, pela ref, e `timeout-minutes` no job.
- Onde: `.github/workflows/ci.yml`.
- Dev: Dev Ops.
- Depende de: T8 commitada (mesmo arquivo; só começa depois do commit da T8).
- Reaproveita: o workflow de T5 e T8.
- Atende: RN-14; CA-18, CA-19.
- Detalhes: o grupo inclui o nome do workflow e o número do pull request, caindo para a ref em push na main, para que pushes na main não cancelem pull requests e vice-versa. O valor do `timeout-minutes` fica com folga sobre o tempo da execução verde de T7 e é registrado no relato da tarefa.
- Pronto quando: o arquivo tem `concurrency` com `cancel-in-progress: true` e um grupo que separa pull requests da main, e o job tem `timeout-minutes`; YAML válido. O cancelamento real é observado no pull request #5 se houver dois envios seguidos; senão, fica registrado como não testado.
- Teste: nenhum localmente; conferência no GitHub no gate de fase 5.
- Gate: `npm run typecheck && npm run lint` e conferência do arquivo contra os critérios.
- Commit: `Chore :see_no_evil: [#2] Adiciona cancelamento e limite de tempo ao CI`.
- Modelo: padrao.
- Observação: o Reviewer notou que a mensagem do commit ("Adiciona cancelamento de execuções antigas e limite de tempo no CI") difere da prevista aqui, mas segue o padrão de commits. Na T12, o cancelamento passa a valer só em pull request.
- Status: feita. Commit dc4c91a. `concurrency` com `cancel-in-progress`, agrupado pelo número do pull request ou pela ref, e `timeout-minutes: 15`. Gate de fase 5 passou; CI verde no pull request #5: https://github.com/felipe-sant/web-service-template/actions/runs/50699872932. O cancelamento e o limite de tempo não foram observados na prática.

### T11 [P] Remove o arquivo de entrada inexistente do package.json
- O quê: remove o campo `"main": "index.js"` do `package.json`, porque esse arquivo não existe.
- Onde: `package.json` (só esse campo; o `package-lock.json` não muda).
- Dev: Dev Ops.
- Depende de: nada.
- Reaproveita: nada.
- Atende: RN-16; CA-21.
- Pronto quando: o campo não existe mais; `npm ci` roda sem erro e `git diff --exit-code package-lock.json` não mostra diferença.
- Teste: nenhum (configuração).
- Gate: `npm ci && git diff --exit-code package-lock.json && npm run typecheck && npm run lint`.
- Commit: `Build :rocket: [#2] Remove o arquivo de entrada inexistente do package.json`.
- Modelo: economico.
- Status: feita. Commit 2426281. Gate: `main` removido do `package.json`, `npm ci` sem erro e lock sem diferença. Gate de fase 5 passou.


### T12 [P] Separa o CI em três workflows: Build, Lint e Testes
- O quê: troca o `ci.yml` único por três workflows independentes, Build, Lint (typecheck e depois lint) e Testes, com o cancelamento só em pull request.
- Onde: `.github/workflows/` (remove `ci.yml` com `git rm` e cria um arquivo por workflow, por exemplo `build.yml`, `lint.yml` e `testes.yml`).
- Dev: Dev Ops.
- Depende de: nada (T8 e T10 já commitadas).
- Reaproveita: os passos, gatilhos, permissões, `timeout-minutes` e `concurrency` do `ci.yml` atual.
- Atende: RN-04, RN-05, RN-06, RN-07, RN-11, RN-12, RN-13, RN-14, RN-17; CA-07, CA-08, CA-09, CA-10, CA-11, CA-12, CA-13, CA-16, CA-17, CA-18, CA-19, CA-22.
- Detalhes: cada workflow com `name` igual ao nome da checagem (`Build`, `Lint`, `Testes`), gatilhos `pull_request` e `push` com `branches: [main]`, `permissions: contents: read`, Node do `.nvmrc` com `cache: npm`, `npm ci`, `timeout-minutes: 15` no job, `concurrency` com grupo que inclui `github.workflow` e o número do pull request ou a ref, e `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`. No Lint, passos nomeados `Typecheck` e `Lint`, nessa ordem, sem `continue-on-error`. Sem segredos e sem comentários no YAML.
- Pronto quando: o `ci.yml` não existe mais; os três arquivos existem com os itens acima; nenhum grupo de `concurrency` é igual entre os workflows; YAML válido. A prova no GitHub é a T14.
- Teste: nenhum localmente; a prova é a T14.
- Gate: `npm run typecheck && npm run lint` e conferência dos três arquivos contra os critérios.
- Commit: `Chore :see_no_evil: [#2] Separa o CI em build, lint e testes`.
- Modelo: padrao.
- Status: feita. Commit 4269be7: `build.yml` e `testes.yml` novos, `lint.yml` é o antigo `ci.yml` renomeado. Gate de fase 6 passou (build, typecheck, lint e testes, com 1 teste). A mensagem do commit difere um pouco da prevista aqui, mas segue o padrão.

### T13 [P] Atualiza a seção do CI no README
- O quê: atualiza no README a seção do CI para descrever as três checagens independentes e os comandos de cada uma.
- Onde: `README.md` (só a seção do CI).
- Dev: Dev Doc. O Dev Ops não edita o README.
- Depende de: nada (usa o contrato do Desenho).
- Reaproveita: o README da T6.
- Atende: RN-10, RN-17; CA-15, CA-23.
- Detalhes: Build roda `npm run build`; Lint roda `npm run typecheck` e depois `npm run lint`; Testes roda `npm test`; as três rodam em todo pull request e push na main, em paralelo, e a falha de uma não impede as outras.
- Pronto quando: a seção cita as três checagens com os mesmos nomes dos workflows e os comandos batem com os scripts do `package.json`.
- Teste: nenhum (documentação).
- Gate: conferência dos nomes das checagens e dos comandos contra os workflows da T12 (se já commitada) e o `package.json`.
- Commit: `Docs :bulb: [#2] Atualiza a seção do CI no README`.
- Modelo: economico.
- Status: feita. Commit d917286, só com o README.

### T14 Prova o verde e o vermelho das três checagens
- O quê: confirma no pull request #5 as três checagens verdes e, em um pull request descartável com um teste quebrado, que só a checagem Testes fica vermelha.
- Onde: pull request #5 (verde) e um pull request de uma branch descartável criada a partir da `feat/2-ci-build-lint-testes` (vermelho).
- Dev: Dev Ops.
- Depende de: T12 e T13 commitadas e branch enviada pelo Dev Ops.
- Reaproveita: o roteiro e o teste de exemplo da T7.
- Atende: RN-05, RN-12, RN-17; CA-07, CA-10, CA-11.
- Pronto quando: no pull request #5, Build, Lint e Testes aparecem verdes como checagens separadas; no pull request descartável, com um commit que quebra o teste de exemplo, Testes fica vermelha com a mensagem do teste visível e Build e Lint ficam verdes, rodando até o fim; o pull request descartável é fechado sem merge e a branch é apagada, local e remota; os links das execuções ficam registrados no pull request #5. A branch principal não recebe o commit quebrado.
- Teste: e2e manual no GitHub.
- Gate: as três checagens verdes no último commit do pull request #5 e pull request descartável fechado.
- Modelo: padrao.
- Status: feita. Verde no pull request #5, commit 4269be7: Build https://github.com/felipe-sant/web-service-template/actions/runs/50700216005, Lint https://github.com/felipe-sant/web-service-template/actions/runs/50700215909, Testes https://github.com/felipe-sant/web-service-template/actions/runs/50700215902. Vermelho no pull request descartável #7, onde só Testes ficou vermelha: Testes https://github.com/felipe-sant/web-service-template/actions/runs/50700321976, Lint (verde) https://github.com/felipe-sant/web-service-template/actions/runs/50700321987, Build (verde) https://github.com/felipe-sant/web-service-template/actions/runs/50700322022. O #7 foi fechado sem merge, a branch e a worktree temporária foram removidas e a descrição do #5 foi atualizada.

## Observações da entrega

- Aprovada pelo Reviewer na terceira revisão, em 2026-12-20, sem achado que bloqueie.
- Sugestão do Reviewer adiada por decisão do usuário: usar `${{ github.workflow }}` no grupo de `concurrency` no lugar do prefixo fixo, para que uma cópia futura de um workflow não cancele a checagem original.
- Diferença entre o Desenho e a entrega: o Desenho e a T12 falam em grupo com `${{ github.workflow }}`, e a entrega usa um prefixo fixo por workflow (`build-`, `lint-` e `testes-`, seguidos do número do pull request ou da ref). O resultado é o mesmo: uma checagem não cancela as outras.
- Não testado no GitHub: o caso em que a conferência de tipos falha e o lint aparece como pulado dentro da checagem Lint (CA-11 e CA-17). Foi provado só localmente.
- Pendente depois do merge: conferir que o push na main dispara as três checagens e que elas ficam verdes (CA-08 e critério de sucesso). O usuário decidiu fazer o merge agora.

## Dúvidas

Nenhuma. Decisões registradas na aprovação (2026-12-20):

- Prova do vermelho (T7) em um pull request separado, de uma branch descartável, fechado depois; a prova do verde fica no pull request principal. Decidido pelo usuário.
- Node 26 no CI, lido do `.nvmrc`; localmente `engines` a partir de 22.13. Confirmado pelo usuário.
- Quando uma etapa do CI falha, as seguintes são puladas (RN-12). Confirmado pelo Product Owner: a issue não define, e o padrão fica. Substituída depois pela decisão do usuário de separar o CI em três checagens independentes (ver abaixo).
- Formatador (Prettier) e checagem de formatação ficam fora do escopo e viram uma issue separada. Decidido pelo usuário.
- Mudanças da revisão (T8 a T11, RN-13 a RN-16, CA-17 a CA-21) aprovadas pelo usuário em 2026-12-20, depois da revisão do código: typecheck no CI, cancelamento e limite de tempo, configuração do lint na forma atual e remoção do arquivo de entrada inexistente.
- CI separado em três checagens independentes (Build, Lint com a conferência de tipos e Testes), RN-12 reescrita, RN-17, CA-22, CA-23 e as tarefas T12 a T14 aprovados pelo usuário em 2026-12-20. Também aprovado pelo usuário: a sugestão do Reviewer de cancelar as execuções antigas só em pull request.
