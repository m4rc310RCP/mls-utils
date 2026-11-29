# mls-utils-api

API base em Node.js 22, TypeScript, Express 5, tsoa, TypeORM e MySQL. Inclui
uma entidade de exemplo, uma migração inicial, health check público e Swagger.
Não contém CRUD nem regras de negócio.

## Pré-requisitos

- Node.js 22
- pnpm 12.14.0
- MySQL disponível para desenvolvimento e execução

## Configuração local

```sh
cp .env.example .env
```

Preencha `DATABASE_URL` no `.env` com a URL de um banco MySQL de
desenvolvimento vazio, por exemplo `mysql://usuario:senha@localhost:3306/mls_utils`.
Não versione o `.env` nem compartilhe credenciais. `PORT` é opcional (padrão
`3000`) e `NODE_ENV` deve ser `development` localmente.

O pnpm não executa scripts de instalação de dependências; o script opcional de
telemetria de `@scarf/scarf` é ignorado. Antes de adicionar uma dependência que
precise de script de instalação, revise seu comportamento e ajuste a política em
`pnpm-workspace.yaml`.

Instale dependências e crie a tabela inicial:

```sh
pnpm install
pnpm migration:run
```

A migração versionada cria somente `CAD_EXAMPLE`. Ela deve ser revisada e
executada em um banco de desenvolvimento vazio antes de promover o projeto. Não
use `synchronize` nem aplique migrações automaticamente no deploy. Para gerar
uma migração futura, conecte o data source ao banco de desenvolvimento correto,
gere com um nome descritivo, revise o diff e valide `up`/`down`.

## Comandos

```sh
pnpm dev          # inicia após conectar ao MySQL
pnpm tsoa:gen     # gera rotas Express e Swagger
pnpm build        # compila TypeScript em dist/
pnpm start        # inicia o build de produção
pnpm f            # formata fontes e configurações
```

O build de produção é iniciado por `pnpm start`. A aplicação encerra com código
não zero e sem abrir a porta quando não consegue conectar ao banco. O
encerramento por `SIGINT` e `SIGTERM` fecha o servidor e a conexão.

## Endpoints

- `GET /v1/health`: público, HTTP 200 e
  `{"nr_status":200,"ds_mensagem":"OK"}`.
- `GET /docs`: interface Swagger.
- `GET /swagger`: especificação OpenAPI em JSON.

O health informa que a aplicação está respondendo; não verifica o banco em cada
requisição. A aplicação só começa a escutar depois de estabelecer a conexão
inicial com o MySQL.

## CI/CD e configuração externa

Os workflows [deploy_dokku_dev.yml](.github/workflows/deploy_dokku_dev.yml) e
[deploy_dokku_prod.yml](.github/workflows/deploy_dokku_prod.yml) validam PRs
para `develop` e `main` e publicam somente pushes nessas branches pela action
oficial `dokku/github-action`. Cada deploy usa o SHA do evento, verifica
novamente o HEAD da branch após obter o bloqueio e ignora uma execução obsoleta.
A concorrência impede dois deploys simultâneos por ambiente; o GitHub mantém
apenas uma execução pendente por grupo e uma nova pendente pode substituir
outra. Se um deploy for interrompido, confira o estado da aplicação e do Dokku,
e reexecute o workflow para o commit atual. O workflow não força o push: um
push não fast-forward falha e exige intervenção, sem reescrever a branch do
GitHub.

Configure no GitHub os Environments `development` e `production`, cada um com:

| Tipo     | Nome                    | Valor                                                                    |
| -------- | ----------------------- | ------------------------------------------------------------------------ |
| Variable | `DOKKU_HOST`            | Host SSH do Dokku, sem esquema ou caminho                                |
| Variable | `DOKKU_APP_NAME`        | Nome da aplicação Dokku específica do ambiente                           |
| Variable | `DOKKU_DEPLOY_BRANCH`   | Branch de deploy no Dokku, normalmente `master`                          |
| Secret   | `DOKKU_SSH_PRIVATE_KEY` | Chave privada restrita ao destino                                        |
| Variable | `DOKKU_SSH_HOST_KEY`    | Linha de chave pública do host, validada previamente por canal confiável |

Provisionar esses valores e criar as aplicações Dokku são tarefas externas.
O host key cadastrado deve incluir o hostname e a chave SSH no formato conhecido
pela action, obtido e validado por um canal confiável antes de ser adicionado ao
Environment. Nunca inclua os valores reais no repositório ou em logs. Configure
proteção de branches, revisões e checks obrigatórios no GitHub; essas proteções
ainda estão pendentes. A aprovação do Environment `production` também pode ser
habilitada. Os workflows não foram conectados a um destino real.

O deploy de produção assume `main`. Se a branch oficial do repositório for
`master`, ajuste o gatilho, a verificação de HEAD e a documentação antes de
habilitar o workflow.

## Fluxo Git

O projeto começa em `feature/esqueleto-inicial`, uma branch órfã para o commit
inicial. Depois do primeiro commit, `main` e `develop` devem apontar para essa
mesma base. Configure o remote e publique essas branches manualmente quando
estiver pronto; nenhum envio ou deploy inicial é feito automaticamente.

Para mudanças normais, use `feature/<descricao>`, `fix/<descricao>`,
`docs/<descricao>` ou `chore/<descricao>` a partir de `develop` e abra PR para
`develop`. Promova por PR de `develop` para `main`. Para emergências, use
`hotfix/<descricao>` a partir de `main`, faça PR para `main` e depois sincronize
`main` em `develop`. Preserve a ancestralidade com merge commits entre branches
permanentes. Use Conventional Commits em português, por exemplo
`feat(api): adicionar endpoint`.

## Validação pendente

`pnpm install`, geração tsoa e build são verificáveis localmente. A execução da
migração e o smoke test do servidor dependem de um MySQL de desenvolvimento
acessível. Os deploys não podem ser comprovados até que os Environments, as
proteções e os destinos Dokku sejam configurados externamente.
