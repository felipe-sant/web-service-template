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

| Comando             | O que faz                                                                    |
| ------------------- | ---------------------------------------------------------------------------- |
| `npm run build`     | Compila o código TypeScript e gera a saída na pasta `dist/`.                 |
| `npm run typecheck` | Confere os tipos de todos os arquivos, inclusive os testes, sem gerar saída. |
| `npm run lint`      | Aponta problemas de código com o oxlint (configuração em `.oxlintrc.json`).  |
| `npm test`          | Roda a suíte de testes uma vez, com o Vitest.                                |

Cada comando termina com falha quando encontra um problema e mostra o arquivo e o motivo.

## Verificação automática (CI)

O CI tem três checagens independentes, cada uma em um arquivo próprio, e cada uma aparece separada no pull request:

- Build: roda `npm run build`.
- Lint: roda `npm run typecheck` e depois `npm run lint`. Se a conferência de tipos falhar, o lint em si não roda.
- Testes: roda `npm test`.

As três rodam ao mesmo tempo em todo pull request e em todo push na `main`, com os mesmos comandos descritos acima e o Node registrado no `.nvmrc`. Uma não para as outras: quando algo quebra, a checagem que falhou fica vermelha com o motivo, e os motivos das demais aparecem juntos.

## Contribuindo

O padrão de branches e commits está em `.github/CONTRIBUTING.md`.
