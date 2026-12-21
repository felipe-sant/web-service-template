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

| Comando             | O que faz                                                              |
| ------------------- | ---------------------------------------------------------------------- |
| `npm run build`     | Compila o código TypeScript e gera a saída na pasta `dist/`.           |
| `npm run typecheck` | Confere os tipos de todos os arquivos, inclusive os testes, sem gerar saída. |
| `npm run lint`      | Aponta problemas de código com o ESLint.                               |
| `npm test`          | Roda a suíte de testes uma vez, com o Vitest.                          |

Cada comando termina com falha quando encontra um problema e mostra o arquivo e o motivo.

## Verificação automática (CI)

O CI roda a instalação, o build, o lint e os testes, como etapas separadas, em todo pull request e em todo push na `main`. Ele usa os mesmos comandos descritos acima e o Node registrado no `.nvmrc`. Se uma etapa falhar, a checagem fica vermelha e mostra qual foi e por quê.

## Contribuindo

O padrão de branches e commits está em `.github/CONTRIBUTING.md`.
