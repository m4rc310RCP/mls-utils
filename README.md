# mls-utils-api

API em Node.js 22, TypeScript, Express 5, tsoa, TypeORM e MySQL. Inclui
consultas públicas de localidades brasileiras, health check e Swagger. Não
contém operações de escrita nem regras de negócio.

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

`pnpm-workspace.yaml` controla os scripts de instalação aprovados pelo pnpm 12.
O projeto permite o postinstall de `@scarf/scarf`, que pode enviar telemetria de
instalação. Revise qualquer script de dependência antes de autorizá-lo.

O Dockerfile copia `pnpm-workspace.yaml` antes de instalar dependências nos
estágios de build e runtime. Mantenha esse arquivo nessa cópia: se for omitido,
o pnpm pode falhar com `ERR_PNPM_IGNORED_BUILDS` mesmo quando a instalação local
funciona.

Instale dependências e aplique as migrações:

```sh
pnpm install
pnpm migration:run
```

As migrações criam `CAD_EXAMPLE` e as tabelas `CAD_REGIAO`, `CAD_ESTADO`,
`CAD_MUNICIPIO` e `CAD_DISTRITO`, incluindo os dados de localidades. Revise e
execute as migrações em um banco de desenvolvimento antes de promover o
projeto. Não use `synchronize` nem aplique migrações automaticamente no deploy.
Para gerar uma migração futura, conecte o data source ao banco de
desenvolvimento correto, gere com um nome descritivo, revise o diff e valide
`up`/`down`.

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
- `GET /v1/localidades/distritos`: aceita `nome`, `sg_estado`,
  `id_municipio`, `pagina` e `limite`.
- `GET /v1/localidades/municipios`: aceita `nome`, `sg_estado`, `id_estado`,
  `pagina` e `limite`.
- `GET /v1/localidades/estados`: aceita `nome`, `sg_estado`, `id_regiao`,
  `pagina` e `limite`.
- `GET /v1/localidades/regioes`: aceita `nome`, `pagina` e `limite`.
- `GET /docs`: interface Swagger.
- `GET /swagger`: especificação OpenAPI em JSON.

As buscas por `nome` são parciais e não diferenciam maiúsculas de minúsculas.
O filtro `sg_estado` usa a sigla da UF; em distritos e municípios filtra pelo
estado, enquanto em estados consulta a própria sigla. As respostas são
ordenadas pelo código IBGE e incluem `paginacao` com `pagina`, `limite`, `total`
e `total_paginas`. A página padrão é `1`; o limite padrão é `20` e o máximo é
`100`.

Cada município possui um distrito-sede, cujo código termina em `05`; esses
registros são identificados por `in_municipio: true` na resposta de distritos.

#### Fluxo para listar os distritos de um município

Para ferramentas MCP ou assistentes que precisem responder quais distritos
pertencem a um município informado pelo nome:

1. Consulte `GET /v1/localidades/municipios?nome=<nome>`; inclua
   `sg_estado=<UF>` quando conhecida para reduzir ambiguidades.
2. Confirme o município exato nos resultados e use seu `id_municipio`. Se
   houver municípios homônimos e a UF não estiver disponível, peça
   esclarecimento em vez de escolher um arbitrariamente.
3. Consulte `GET /v1/localidades/distritos?id_municipio=<id_municipio>`.
   Percorra as páginas até `paginacao.total_paginas` para incluir todos os
   distritos vinculados ao município.

Os dados foram baixados da API de localidades do IBGE
(`https://servicodados.ibge.gov.br/api/v1/localidades`) e estão versionados em
`src/v1/@presentation/database/data/ibge-localidades.v1.json`. A aplicação não
consulta a API externa em tempo de execução. Para atualizar os dados no futuro,
revise um novo snapshot e crie uma nova migração, sem alterar snapshots já
usados por migrações aplicadas.

O health informa que a aplicação está respondendo; não verifica o banco em cada
requisição. A aplicação só começa a escutar depois de estabelecer a conexão
inicial com o MySQL.

## CI/CD e configuração externa

Os workflows [deploy_dokku_dev.yml](.github/workflows/deploy_dokku_dev.yml) e
[deploy_dokku_prod.yml](.github/workflows/deploy_dokku_prod.yml) publicam via
`dokku/github-action@master` no host `m4rc310.com.br`. O workflow DEV roda em
push para `develop` e PR com destino a `dokku`; o de produção roda em push para
`main` e PR com destino a `dokku`. Ambos os eventos executam o deploy.

Como `branch` usa `${{ github.ref_name }}`, pushes publicam as branches de
origem (`develop` ou `main`) no Dokku. Em PR, o valor é o ref de merge do GitHub
(por exemplo, `123/merge`), publicado como branch no Dokku. Os dois workflows
usam `--force`, que pode sobrescrever a branch remota de destino; os apps DEV e
PROD devem ser exclusivos desses workflows.

Configure no GitHub as variáveis `DOKKU_APP_DEV_NAME` e `DOKKU_APP_PROD_NAME`
com os nomes das aplicações correspondentes, e o segredo
`DOKKU_SSH_PRIVATE_KEY` com a chave privada autorizada no servidor. Não coloque
valores sensíveis no repositório nem nos logs. A action e o checkout usam a
referência móvel `@master`, conforme o padrão solicitado. Configure proteções
de branch e revisão de PR no GitHub; essas configurações externas ainda estão
pendentes. Os workflows não foram conectados nem executados contra o servidor.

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
