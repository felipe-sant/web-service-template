# Adicionar build, lint e testes rodando no CI a cada pull request

> Status: em-andamento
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
- RN-12: Quando uma etapa do CI falha, as etapas seguintes são puladas e aparecem como puladas no resultado. Fonte: Product Owner (a issue não define; o padrão foi mantido).

## Critérios de aceite

- CA-01: QUANDO quem desenvolve, com as dependências instaladas, roda o comando de build ENTÃO o sistema DEVE compilar o código sem erro e gerar a saída na pasta de saída, que não vai para o repositório. Cobre RN-01, RN-02.
- CA-02: QUANDO quem desenvolve roda o comando de lint num código sem problemas ENTÃO o sistema DEVE terminar com sucesso, sem erros. Cobre RN-01, RN-02.
- CA-03: QUANDO o código tem um problema que o lint reconhece (por exemplo, um tipo genérico demais proibido pelas regras recomendadas) ENTÃO o comando de lint DEVE terminar com falha e apontar o arquivo e a linha. Cobre RN-02, RN-05.
- CA-04: QUANDO quem desenvolve roda o comando de testes ENTÃO o sistema DEVE rodar a suíte uma vez, sem ficar observando arquivos, e mostrar o teste de exemplo passando. Cobre RN-02, RN-03.
- CA-05: QUANDO um teste falha ENTÃO o comando de testes DEVE terminar com falha e mostrar qual teste falhou e o valor esperado e o recebido. Cobre RN-02, RN-05.
- CA-06: QUANDO o código tem erro de tipo ENTÃO o comando de build DEVE terminar com falha e mostrar o arquivo e a linha do erro. Cobre RN-02, RN-05.
- CA-07: QUANDO um pull request é aberto, atualizado com novo commit ou reaberto, para qualquer branch ENTÃO o CI DEVE rodar instalação, build, lint e testes. Cobre RN-04.
- CA-08: QUANDO há um push na main (inclusive o merge de um pull request) ENTÃO o CI DEVE rodar build, lint e testes. Cobre RN-04.
- CA-09: QUANDO há push numa branch que não é a main e sem pull request aberto ENTÃO o CI NÃO DEVE rodar. Cobre RN-04.
- CA-10: QUANDO build, lint e testes passam no CI ENTÃO a checagem DEVE aparecer verde no pull request. Cobre RN-05.
- CA-11: QUANDO uma das etapas falha no CI ENTÃO a checagem DEVE aparecer vermelha, e o resultado DEVE mostrar build, lint e testes como etapas separadas, com nome, deixando claro qual delas falhou e a mensagem de erro dela, e as etapas seguintes DEVEM aparecer como puladas. Cobre RN-05, RN-12.
- CA-12: QUANDO o CI instala as dependências ENTÃO ele DEVE usar a instalação limpa a partir do arquivo de travamento, falhando se o arquivo estiver desatualizado em relação à lista de dependências. Cobre RN-06, RN-09.
- CA-13: QUANDO o CI roda ENTÃO ele DEVE usar a versão do Node registrada no projeto (26). Cobre RN-07.
- CA-14: QUANDO quem desenvolve usa Node 22.13 ou mais novo ENTÃO os três comandos DEVEM rodar sem erro. Cobre RN-08.
- CA-15: QUANDO alguém lê o README ENTÃO ele DEVE encontrar a versão do Node esperada, como instalar as dependências e como rodar build, lint e testes, com o que cada comando faz. Cobre RN-10.
- CA-16: QUANDO se procura no código e nos arquivos de configuração novos ENTÃO não DEVE haver comentários, segredos nem valores de ambiente reais. Cobre RN-11.

## Critérios de sucesso

- O pull request desta tarefa mostra a checagem do CI verde, com build, lint e testes como etapas separadas.
- Ficou provado, em um pull request separado e descartável, que uma etapa quebrada deixa a checagem vermelha com o motivo visível (ver T7).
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
- Ferramentas: TypeScript compila de `src/` para `dist/` (já ignorada no `.gitignore`), sem levar os arquivos de teste para `dist/`; o typecheck confere todos os arquivos, inclusive os testes, sem gerar saída. ESLint usa configuração plana com as regras recomendadas do ESLint e do typescript-eslint, ignorando `dist/`. Vitest roda em modo único (`vitest run`).
- CI: um workflow do GitHub Actions com gatilhos `pull_request` (todas as branches) e `push` na `main`, um job em `ubuntu-latest` com os passos: baixar o código, preparar o Node lendo o `.nvmrc` com cache do npm, `npm ci`, `npm run build`, `npm run lint`, `npm test`, cada um como passo com nome próprio. O job para na primeira etapa que falha e as seguintes aparecem como puladas (RN-12, confirmado pelo Product Owner).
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
- Status: pendente.

## Dúvidas

Nenhuma. Decisões registradas na aprovação (2026-12-20):

- Prova do vermelho (T7) em um pull request separado, de uma branch descartável, fechado depois; a prova do verde fica no pull request principal. Decidido pelo usuário.
- Node 26 no CI, lido do `.nvmrc`; localmente `engines` a partir de 22.13. Confirmado pelo usuário.
- Quando uma etapa do CI falha, as seguintes são puladas (RN-12). Confirmado pelo Product Owner: a issue não define, e o padrão fica.
- Formatador (Prettier) e checagem de formatação ficam fora do escopo e viram uma issue separada. Decidido pelo usuário.
