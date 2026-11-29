# Guia para criar uma API a partir do cash-api

# 

Este documento é uma especificação para um agente criar, em um novo  
repositório, um esqueleto funcional inspirado neste projeto. Ele descreve a  
estrutura e as convenções reutilizáveis, não uma cópia das regras de negócio.

## Pré-requisito: versionamento com Git

# 

Antes de criar ou alterar qualquer arquivo, verifique no diretório do projeto se  
ele pertence a um repositório Git, por exemplo com  
`git rev-parse --show-toplevel`, e confira se a raiz identificada corresponde  
ao repositório pretendido. Se não houver repositório Git, inicialize-o  
localmente na raiz do projeto com `git init`. Não crie um repositório aninhado  
se o projeto já estiver no repositório pretendido. Se a raiz encontrada for  
inesperada, peça orientação antes de inicializar ou alterar qualquer repositório.

Se não for possível verificar ou inicializar por falta do Git ou outro erro,  
informe o impedimento e aguarde sua resolução. Consulte `git status --short`  
antes de editar e preserve alterações existentes. Para cada tarefa, crie uma  
branch específica e, após validar e revisar as alterações, faça um commit  
conforme a seção 12, respeitando instruções superiores e eventuais orientações  
contrárias do usuário. Não é necessário verificar ou configurar remote: essa  
configuração é responsabilidade do desenvolvedor humano.

## 1\. Objetivo e escopo

# 

Entregue uma API Node.js com TypeScript, Express, TypeORM, MySQL, tsoa e Swagger.  
Ela deve conter somente:

-   Uma entidade simples de demonstração, persistida por meio de migração.
-   Uma rota pública `GET /v1/health`, sem consultar o banco a cada requisição.
-   Inicialização do servidor, configuração por ambiente, tratamento de erros,  
    logs básicos, geração de rotas e documentação OpenAPI.

Não implemente CRUD, autenticação, usuários, finanças, agendamentos, seeds,  
webhooks, WebSocket ou integrações do cash-api. Eles são funcionalidades de  
domínio, não requisitos desta base. Não inclua dependências nem variáveis de  
ambiente para funcionalidades que não foram implementadas.

O health informa que a aplicação está respondendo: ele não é um teste  
contínuo de conectividade com o banco. Para seguir o ciclo de inicialização do  
projeto de referência, a aplicação só deve começar a escutar depois de conectar  
ao MySQL. Portanto, sem banco disponível ela não inicia e o health não responde.

## 2\. Tecnologias e configuração

# 

| Tecnologia | Responsabilidade |
| --- | --- |
| Node.js e pnpm | Runtime e gerenciamento de dependências e lockfile. |
| TypeScript | Tipagem estática, compilação para CommonJS e decorators. |
| Express 5 | Servidor HTTP e cadeia de middleware. |
| tsoa e `@tsoa/runtime` | Contratos tipados, validação de entrada, rotas Express e OpenAPI 3. |
| TypeORM, `mysql2` e `reflect-metadata` | Mapeamento de entidades, conexão MySQL e migrações. |
| `dotenv` | Carregamento da configuração local. |
| `cors` | Middleware CORS; ajustar origens conforme o ambiente. |
| `swagger-ui-express` | Interface interativa da documentação. |
| `ts-node`, `ts-node-dev` e Prettier | CLI TypeORM em desenvolvimento, execução local e formatação. |

Use Node.js 22 e pnpm, com versões compatíveis fixadas no projeto e  
`pnpm-lock.yaml` versionado. O cash-api usa TypeScript 5, Express 5, TypeORM 0.3  
e tsoa 6; essas são referências de versão, não justificativa para instalar todas  
as dependências do projeto original. Inclua também os pacotes de tipos  
necessários, como `@types/node`, `@types/express`, `@types/cors` e  
`@types/swagger-ui-express`.

No pnpm 12, mantenha as permissões de scripts de dependências em
`pnpm-workspace.yaml` usando `allowBuilds`, aprovando somente os pacotes que
foram revisados. Se o projeto usa esse arquivo, copie-o para cada estágio Docker
antes de executar `pnpm install`; sem a configuração, o pnpm pode rejeitar
scripts com `ERR_PNPM_IGNORED_BUILDS`, mesmo que a instalação local funcione.

Use `tsconfig.json` com `target: "ES2020"`, `module: "commonjs"`,  
`rootDir: "src"`, `outDir: "dist"`, `strict: true`,  
`experimentalDecorators: true`, `emitDecoratorMetadata: true`,  
`esModuleInterop: true`, `resolveJsonModule: true`,  
`forceConsistentCasingInFileNames: true` e `skipLibCheck: true`. Inclua os  
arquivos TypeScript de `src` e exclua `dist` e `node_modules`.

## 3\. Estrutura desejada

# 

```text
.
├── .env.example
├── .gitignore
├── .dockerignore
├── .github/
│   └── workflows/
│       ├── deploy_dokku_dev.yml
│       └── deploy_dokku_prod.yml
├── Dockerfile
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsoa.json
└── src/
    └── v1/
        └── @presentation/
            ├── controllers/
            │   ├── defaults/
            │   │   └── default-controller.v1.ts
            │   └── health/
            │       └── health-controller.v1.ts
            ├── database/
            │   ├── data-source.ts
            │   ├── mysql-data-source.v1.ts
            │   ├── dtos/
            │   │   └── health-dto.v1.ts
            │   ├── migration/
            │   │   └── <timestamp>-CreateExampleTable.ts
            │   └── models/
            │       └── examples/
            │           └── example-model.v1.ts
            ├── middleware/
            │   ├── errors/
            │   │   └── error-middleware.v1.ts
            │   └── logging/
            │       └── request-logger.v1.ts
            ├── routes/
            │   └── routes.ts              # gerado pelo tsoa
            ├── server.ts
            └── swagger.json               # gerado pelo tsoa
```

`services/`, `schedulers/`, `database/seeds/` e `src/v1/@types/` são locais  
existentes ou compatíveis com o projeto de referência, mas não precisam ser  
criados vazios. Adicione-os apenas quando houver uma necessidade real.

## 4\. Convenções de nomes e organização

# 

-   Mantenha a versão da API no diretório `src/v1` e o código de apresentação em  
    `@presentation`. Rotas HTTP dessa versão começam por `/v1`.
-   Separe controllers e modelos por domínio em subdiretórios plurais, como  
    `controllers/health` e `database/models/examples`. DTOs ficam em  
    `database/dtos` ou, quando apropriado, junto do controller.
-   Use nomes de arquivo em kebab-case e sufixo `.v1.ts` para código versionado:  
    `health-controller.v1.ts`, `example-model.v1.ts`, `health-dto.v1.ts` e  
    `error-middleware.v1.ts`. `server.ts`, `data-source.ts` e arquivos gerados  
    são exceções compatíveis com a estrutura existente.
-   Classes e enums usam PascalCase (`HealthController`, `Example`); métodos,  
    propriedades e variáveis usam camelCase (`getHealth`, `createdAt`).  
    Interfaces públicas seguem o padrão `IHealthResponse`.
-   Nomeie tabelas explicitamente nos decorators, em maiúsculas com prefixo de  
    domínio, por exemplo `CAD_EXAMPLE`. Nomeie colunas explicitamente em  
    snake\_case, usando no máximo um `_`: `id_example`, `nm_example`,
    `dt_criacao`, `dt_transacao`, `in_municipio`. Evite encadear palavras com
    vários `_`, como `in_sede_municipal`. Propriedades TypeScript podem ter
    nomes em inglês, mapeados com `name`.
-   Nos contratos públicos preserve os nomes em português e os prefixos  
    estabelecidos quando aplicáveis: `id_` para identificador, `nm_` para nome,  
    `ds_` para descrição/mensagem, `dt_` para data, `in_` para indicador, `nr_`  
    para número e `tp_` para tipo. Não transforme automaticamente esses nomes  
    em camelCase na resposta.
-   Use ponto e vírgula, indentação de dois espaços, tipos explícitos nos  
    contratos públicos e Prettier. Evite `any`, casts desnecessários e  
    comentários que apenas repetem o código.

## 5\. Entidade e persistência

# 

Crie apenas uma entidade de exemplo em `example-model.v1.ts`, sem relação com  
outros modelos. Este exemplo define a tabela e os nomes físicos:

```ts
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "CAD_EXAMPLE", comment: "Entidade de exemplo." })
export class Example {
  @PrimaryGeneratedColumn({ name: "id_example", type: "int" })
  id!: number;

  @Column({ name: "nm_example", type: "varchar", length: 100 })
  name!: string;

  @Column({ name: "dt_criacao", type: "datetime" })
  createdAt!: Date;

  @Column({ name: "dt_transacao", type: "datetime", nullable: true })
  updatedAt!: Date | null;

  @BeforeInsert()
  setCreation(): void {
    this.createdAt = new Date();
  }

  @BeforeUpdate()
  updateTransaction(): void {
    this.updatedAt = new Date();
  }
}
```

No arquivo `mysql-data-source.v1.ts`, carregue `dotenv` antes de acessar o  
ambiente e exporte `MySQLDataSource`, uma instância de `DataSource` com  
`type: "mysql"`, `url: process.env.DATABASE_URL` e `synchronize: false`.  
Importe `reflect-metadata` antes do uso de entidades. Use os globs abaixo para  
que desenvolvimento carregue TypeScript e produção carregue os arquivos  
compilados:

```ts
const isProd = process.env.NODE_ENV === "production";

// Propriedades de DataSourceOptions; path é importado de "path".
entities: [
  isProd
    ? path.join(__dirname, "./models/**/*.js")
    : "src/v1/@presentation/database/models/**/*.ts",
],
migrations: [
  isProd
    ? path.join(__dirname, "./migration/**/*.js")
    : "src/v1/@presentation/database/migration/**/*.ts",
],
```

Em `database/data-source.ts`, importe `reflect-metadata` e reexporte  
`MySQLDataSource` com o nome `AppDataSource`. Essa mesma exportação deve ser  
usada pelo servidor e indicada à CLI do TypeORM.

Com `synchronize: false`, crie e versione uma migração inicial com `up` e  
`down` que criem e removam somente a tabela de exemplo. Gere-a contra um  
banco de desenvolvimento vazio e revise seu SQL antes de executá-la. Não reutilize  
a migração existente do cash-api: apesar do nome, ela altera uma tabela de  
agendamento e não representa a criação inicial do esquema.

Futuras escritas devem usar repositórios ou `EntityManager` dentro de  
`AppDataSource.transaction`; novas relações, índices e alterações de colunas  
devem ter migrações revisadas e preservar os dados existentes. O health não  
precisa usar a entidade nem fazer operações no banco.

## 6\. Controllers, respostas e rota de demonstração

# 

Crie `MController` em `controllers/defaults/default-controller.v1.ts`,  
estendendo `Controller` do tsoa. Centralize nele `buildResponse` e  
`buildResponseError`: ambos definem o status HTTP com `this.setStatus` e  
devolvem `nr_status` e `ds_mensagem`; o primeiro aceita dados tipados  
adicionais. Não retorne mensagens internas, SQL, credenciais ou stack traces ao  
cliente. Erros inesperados devem ser registrados de forma segura e receber uma  
mensagem genérica.

O projeto de referência também possui `buildPaginatedResponse`, `toResponse` e  
`toResponseList`; implemente-os quando houver necessidade real de paginação ou  
mapeamento. Ao mapear entidades, escolha explicitamente os campos públicos e  
não exponha propriedades internas ou sensíveis por cópia indiscriminada.

Defina em `database/dtos/health-dto.v1.ts` uma interface explícita:

```ts
export interface IHealthResponse {
  nr_status: number;
  ds_mensagem: string;
}
```

O controller demonstra o padrão de decorators, herança e resposta. Não adicione  
`@Security` a ele:

```ts
import { Get, Route, Tags } from "tsoa";
import { IHealthResponse } from "../../database/dtos/health-dto.v1";
import { MController } from "../defaults/default-controller.v1";

@Route("health")
@Tags("Health")
export class HealthController extends MController {
  /** Verifica se a aplicação está respondendo. */
  @Get("/")
  public getHealth(): IHealthResponse {
    return this.buildResponse(200, undefined, "OK");
  }
}
```

Implemente a assinatura de `buildResponse` de forma que essa chamada compile em  
modo estrito. A resposta esperada é HTTP 200 com o corpo:

```json
{ "nr_status": 200, "ds_mensagem": "OK" }
```

Em novas rotas, use `@Route`, `@Tags` e decorators HTTP do tsoa; use `@Body`,  
`@Path` e `@Query` conforme o contrato e declare explicitamente os tipos de  
entrada e saída. Valide regras específicas além da validação gerada pelo tsoa.  
Use status HTTP apropriados e documente comportamentos e exemplos relevantes  
com JSDoc e decorators do tsoa, sem criar rotas de demonstração adicionais.

## 7\. Configuração e geração do tsoa

# 

Crie `tsoa.json` com este conteúdo mínimo para uma API pública sem autenticação:

```json
{
  "entryFile": "src/v1/@presentation/server.ts",
  "noImplicitAdditionalProperties": "throw-on-extras",
  "controllerPathGlobs": ["src/v1/@presentation/controllers/**/*.ts"],
  "spec": {
    "outputDirectory": "src/v1/@presentation",
    "specVersion": 3,
    "basePath": "/v1",
    "specFileBaseName": "swagger"
  },
  "routes": {
    "basePath": "/v1",
    "routesDir": "src/v1/@presentation/routes"
  }
}
```

O cash-api possui configurações de JWT e API key; não as copie para esta  
base, pois não há autenticação implementada. Sem segurança global nem  
`@Security`, o Swagger e as rotas geradas devem reconhecer o health como  
público. Caso segurança seja adicionada depois, configure os esquemas e o módulo  
de autenticação de forma coerente com as rotas que efetivamente os exigem.

Gere `routes/routes.ts` e `swagger.json` com `pnpm tsoa:gen` antes do build e  
sempre que contratos, controllers ou configuração de rotas mudarem. Versione  
os dois artefatos gerados, como no projeto original, e nunca os edite  
manualmente. O JSON deve ser importado pelo servidor para também estar  
disponível no build em `dist`.

## 8\. Servidor e middleware

# 

Em `server.ts`:

1.  Importe `reflect-metadata`, carregue a configuração de ambiente e crie o  
    aplicativo Express.
2.  Instale o logger de requisições, CORS e `express.json()`, nessa ordem.  
    O logger deve registrar método, rota sem dados sensíveis, status e duração;  
    um identificador por requisição em `X-Request-Id` segue o padrão existente.  
    Não registre tokens, corpos, parâmetros pessoais ou URLs com query string.
3.  Inicialize `AppDataSource`; se falhar, registre o erro de forma segura e  
    encerre o processo com código diferente de zero, sem abrir a porta.
4.  Após a conexão, execute `RegisterRoutes(app)`, instale o middleware de erro  
    de quatro argumentos do Express depois das rotas e disponibilize o  
    Swagger UI em `/docs` e o JSON em `/swagger`.
5.  Escute em `PORT`, com padrão `3000`. Implemente encerramento controlado do  
    servidor e do data source ao receber sinais de término.

O middleware de erro deve responder no formato `nr_status`/`ds_mensagem`,  
preservar status de erros de validação do tsoa e não expor detalhes internos  
em erros 5xx. Identifique validação por `ValidateError` do tsoa, registre o  
incidente e deixe outros erros conhecidos explicitamente tratados; não converta  
falhas em respostas de sucesso.

## 9\. Ambiente, scripts e execução

# 

Crie `.env.example` sem valores sensíveis, com os nomes `PORT`, `NODE_ENV` e  
`DATABASE_URL`; deixe a URL vazia e explique no README como preenchê-la  
localmente para um MySQL de desenvolvimento. Não copie nem versione um `.env`  
real. Ignore `.env`, variantes locais, `node_modules`, `dist` e logs; mantenha  
o exemplo e o lockfile versionados.

Use os seguintes scripts como referência no `package.json`:

```json
{
  "scripts": {
    "dev": "ts-node-dev src/v1/@presentation/server.ts",
    "build": "tsc",
    "start": "NODE_ENV=production node dist/v1/@presentation/server.js",
    "f": "prettier --write \"./**/*.{js,jsx,ts,tsx,json,css,scss,md}\"",
    "tsoa:gen": "tsoa routes && tsoa spec",
    "typeorm": "typeorm-ts-node-commonjs",
    "migration:generate": "pnpm typeorm migration:generate src/v1/@presentation/database/migration/CreateExampleTable -d src/v1/@presentation/database/data-source.ts",
    "migration:run": "pnpm typeorm migration:run -d src/v1/@presentation/database/data-source.ts"
  }
}
```

O caminho e nome de `migration:generate` acima são apenas para a primeira  
migração. Para cada alteração posterior, escolha um nome descritivo novo e  
revise o data source e o banco de destino antes de gerar. Gerar migrações  
compara entidades com o esquema conectado; não execute contra banco de produção  
sem um processo de revisão e implantação apropriado. Esses scripts da CLI usam  
TypeScript em desenvolvimento e pressupõem que `NODE_ENV` não seja  
`production`; para migrações em produção, use a CLI JavaScript do TypeORM com  
o data source compilado e `NODE_ENV=production`, após o build. O script  
`start` mostrado usa sintaxe POSIX; em Windows configure a variável pelo  
ambiente ou use uma solução multiplataforma se necessário.

Exemplo de execução da migração compilada em ambiente POSIX:

```sh
NODE_ENV=production node ./node_modules/typeorm/cli.js migration:run -d dist/v1/@presentation/database/data-source.js
```

Sequência para um novo projeto:

1.  Prepare o Git e a branch da tarefa conforme o pré-requisito e a seção 12.
2.  Instale as dependências com pnpm e crie um banco MySQL de desenvolvimento  
    vazio. Configure `DATABASE_URL` e, opcionalmente, `PORT` no `.env` local.
3.  Crie a entidade e o data source, gere a migração inicial com  
    `pnpm migration:generate`, revise-a e aplique-a com `pnpm migration:run`.
4.  Crie controllers e servidor, gere os artefatos com `pnpm tsoa:gen` e execute  
    `pnpm build`.
5.  Execute `pnpm dev` ou `pnpm start` após o build. Confirme  
    `GET /v1/health`, `/docs` e `/swagger`.

Forneça um `Dockerfile` baseado em Node.js 22, instalando pnpm e dependências a  
partir do lockfile, compilando a aplicação e iniciando com `pnpm start`. Não  
embuta segredos na imagem; injete configuração no ambiente de execução. O  
servidor deve receber acesso a um MySQL externo e a migração deve ser aplicada  
como etapa explícita de implantação, não por sincronização automática. Crie  
`.dockerignore` para excluir arquivos `.env` reais, `node_modules`, `dist`,  
logs e o diretório `.git` do contexto de build; não copie credenciais para a  
imagem.

Em todo estágio que instala dependências, copie `package.json`,
`pnpm-lock.yaml` e `pnpm-workspace.yaml` antes de executar a instalação. Isso
inclui tanto o estágio de compilação (`pnpm install --frozen-lockfile`) quanto
o estágio runtime (`pnpm install --prod --frozen-lockfile`), para que ambos
usem a mesma política de scripts aprovados do pnpm.

## 10\. Critérios de aceite e entrega

# 

-   `pnpm install`, `pnpm tsoa:gen` e `pnpm build` concluem sem erros.
-   Com MySQL configurado, a migração inicial aplica em banco vazio e cria a  
    tabela e colunas descritas; uma segunda execução não reaplica a migração.
-   Em desenvolvimento e após o build de produção, a API inicia conectada ao  
    banco e `GET /v1/health` responde HTTP 200 com o JSON especificado, sem  
    autenticação. `/docs` carrega e `/swagger` descreve essa rota pública.
-   Sem conexão com o banco, o processo informa a falha e termina sem escutar.
-   Os dois workflows de CI/CD e o fluxo de versionamento das seções seguintes  
    estão documentados e configurados para as branches e ambientes corretos.
-   O repositório contém apenas a entidade e rota solicitadas, sem credenciais,  
    regras de negócio copiadas ou arquivos gerados editados à mão.
-   Documente no README os pré-requisitos, configuração local, comandos,  
    migrações, endpoints e as limitações do health. Se não houver MySQL ou  
    ferramentas disponíveis no ambiente, informe explicitamente quais  
    verificações não puderam ser executadas; não declare sucesso sem verificá-las.

O projeto de referência não possui suíte de testes funcional: `pnpm test` é  
apenas um placeholder. Não afirme que há testes automatizados passando sem  
executá-los. Inclua testes focados se o novo projeto adotar uma infraestrutura  
de testes; no mínimo, realize as verificações de execução acima.

## 11\. CI/CD com GitHub Actions

# 

Crie e versione dois workflows independentes em `.github/workflows/`:

| Arquivo | Eventos e branches | Destino do deploy |
| --- | --- | --- |
| `deploy_dokku_dev.yml` | `pull_request` para `develop` e `push` em `develop` | Ambiente de desenvolvimento |
| `deploy_dokku_prod.yml` | `pull_request` para a branch de produção e `push` nela | Ambiente de produção |

Use como referência o padrão do  
[`deploy_dokku_dev.yml`](vscode-webview://1tag59a3c7fsc1g69nntj65sfu7n2ugffk54bh7dhrki3blphfec/.github/workflows/deploy_dokku_dev.yml) do cash-api:  
runner Ubuntu, checkout com histórico completo e deploy de código via  
`dokku/github-action` por SSH. Essa action é o padrão obrigatório, não  
apenas uma opção; não a substitua por comandos SSH manuais ou por publicação  
de imagens sem solicitação explícita. Adapte os gatilhos, ambientes e  
credenciais como descrito abaixo, em vez de copiar o arquivo literalmente.

Use `main` como nome padrão da branch de produção; se o repositório já usa  
`master`, use `master` em seu lugar. Configure uma única branch de produção  
em todos os lugares, não as duas simultaneamente. Se existirem ambas e não  
estiver claro qual é a oficial, solicite essa decisão ao usuário antes de  
configurar o deploy de produção. A branch GitHub `develop` não precisa ter o  
mesmo nome que a branch de destino configurada no servidor Dokku.

Cada workflow deve ter dois jobs, `ci` e `deploy`, com os seguintes requisitos:

1.  `ci` executa em PR e push: faz checkout, configura Node.js 22 e a versão  
    de pnpm fixada no projeto, instala com `pnpm install --frozen-lockfile`,  
    executa `pnpm tsoa:gen` e `pnpm build` e verifica se os arquivos gerados  
    versionados estão atualizados, falhando se houver diferenças ou arquivos  
    gerados não versionados. Execute os testes quando existir uma suíte funcional;  
    não execute o `pnpm test` placeholder como se fosse uma suíte.
2.  `deploy` depende de `ci` e só executa para o evento `push` na branch  
    correspondente. Abrir ou atualizar PR deve validar, mas nunca publicar.  
    Um merge de PR gera o push que inicia o deploy. O job publica o commit do  
    evento, não o conteúdo de uma branch consultada novamente mais tarde.
3.  Configure `permissions: contents: read` e fixe cada action de terceiros em  
    um SHA completo de commit verificado. Use `actions/checkout` com  
    `fetch-depth: 0` no job que envia código ao Dokku.
4.  Configure `concurrency` por ambiente para impedir deploys simultâneos no  
    mesmo destino. Não cancele uma publicação já em andamento; garanta que uma  
    execução antiga não termine publicando sobre uma versão mais recente: após  
    obter o bloqueio, consulte o HEAD atual da branch de origem e ignore com  
    registro explícito a execução cujo SHA já foi substituído. Documente a  
    política de fila do GitHub e a recuperação de deploys interrompidos.
5.  Associe os jobs de deploy aos GitHub Environments `development` e  
    `production`, respectivamente. Configure proteção de branches, revisões e  
    verificações obrigatórias no GitHub; use aprovação do ambiente de produção  
    quando desejada. Essas proteções são configurações externas ao YAML e devem  
    ser comunicadas como pendentes até serem efetivamente configuradas.

### Destinos e credenciais

# 

O projeto de referência publica no Dokku via SSH. Mantenha esse padrão,  
sem copiar nomes de host, aplicativos ou chaves existentes. Para cada  
Environment, documente as seguintes configurações separadas:

| Tipo | Nome | Finalidade |
| --- | --- | --- |
| Variable | `DOKKU_HOST` | Host SSH do servidor Dokku do ambiente, sem esquema ou caminho. |
| Variable | `DOKKU_APP_NAME` | Nome da aplicação Dokku específica do ambiente. |
| Variable | `DOKKU_DEPLOY_BRANCH` | Branch de deploy configurada no Dokku, normalmente `master`. |
| Secret | `DOKKU_SSH_PRIVATE_KEY` | Chave privada com acesso limitado ao destino. |
| Variable | `DOKKU_SSH_HOST_KEY` | Linha de chave pública do host SSH, validada previamente por canal confiável. |

Crie aplicações, chaves e configurações de runtime separadas para desenvolvimento  
e produção. `DATABASE_URL` e outras configurações da aplicação são  
provisionadas no ambiente do servidor, não incluídas no repositório nem  
impressas no log do workflow. Explique como cadastrar os valores nos  
Environments, sem solicitar que o usuário os compartilhe no chat.

Em cada job de deploy, após as validações, use a seguinte estrutura. O trecho  
ilustra os passos, não é um workflow completo: substitua cada marcador por um  
SHA completo verificado antes de gerar o YAML final e inclua os gatilhos, jobs,  
dependências, ambiente e concorrência exigidos acima.

```yaml
steps:
  - name: Cloning repo
    uses: actions/checkout@<SHA_COMPLETO_VERIFICADO>
    with:
      fetch-depth: 0
      ref: ${{ github.sha }}

  # Insira aqui os passos de validação de configuração e do HEAD atual.

  - name: Push to Dokku
    uses: dokku/github-action@<SHA_COMPLETO_VERIFICADO>
    with:
      branch: ${{ vars.DOKKU_DEPLOY_BRANCH }}
      ci_commit: ${{ github.sha }}
      git_remote_url: ssh://dokku@${{ vars.DOKKU_HOST }}/${{ vars.DOKKU_APP_NAME }}
      ssh_private_key: ${{ secrets.DOKKU_SSH_PRIVATE_KEY }}
      ssh_host_key: ${{ vars.DOKKU_SSH_HOST_KEY }}
      git_push_flags: "--force"
```

O trecho preserva o `--force` usado pelo workflow de referência, mas ele  
reescreve a referência de deploy no Dokku: use-o somente após o responsável  
autorizar essa política para cada ambiente e confirmar que o destino é  
exclusivo do pipeline. Se não houver autorização, omita `git_push_flags` e  
comunique que um push não fast-forward pode falhar; não force branches do  
GitHub. A conferência de SHA atual e a serialização descritas acima continuam  
obrigatórias para evitar que um deploy antigo substitua um mais recente.

Antes de qualquer conexão SSH, valide a identidade do host usando a chave  
conferida fora do workflow. Passe-a como `ssh_host_key` à action e faça o job  
falhar se as configurações necessárias estiverem ausentes; não aceite que a  
action faça descoberta automática do host como substituto. Não copie o passo  
`ssh-keyscan` posterior ao deploy do arquivo original: ele ocorre tarde demais  
e uma chave obtida na mesma conexão não comprova a identidade do servidor. O  
parâmetro `branch` identifica a branch de deploy no Dokku, não  
necessariamente a branch de origem no GitHub. Não copie o gatilho de PR para  
`dokku` do exemplo: PRs validam, mas não publicam.

Para evitar surpresa em produção, não crie destinos remotos, segredos,  
aplicações, proteções ou deploys reais sem autorização. Entregue os arquivos  
preparados e liste as configurações externas pendentes. Se o servidor não  
estiver acessível, valide a sintaxe e os gatilhos dos workflows, mas informe que  
o deploy completo não foi comprovado. A migração é uma etapa explícita e  
revisada de implantação: não use `synchronize` e não execute migrações  
automaticamente sem decisão sobre compatibilidade, backup e rollback.

## 12\. Guia de versionamento Git para a equipe

# 

Adote o fluxo abaixo como padrão do novo projeto, inspirado em Git Flow, mas sem  
impor branches de release permanentes. Documente-o no README ou em um guia de  
contribuição. Ajustes à política de uma equipe existente exigem acordo prévio.

### Branches e promoção

# 

| Branch | Origem | Destino | Uso |
| --- | --- | --- | --- |
| `develop` | Branch de produção na criação do projeto | Ambiente de desenvolvimento | Integração e validação das alterações. |
| `main` ou `master` | Uma única branch de produção escolhida para o repositório | Ambiente de produção | Código aprovado e publicado. |
| `feature/<descricao>` | `develop` | PR para `develop` | Nova funcionalidade. |
| `fix/<descricao>` | `develop` | PR para `develop` | Correção normal. |
| `docs/<descricao>` ou `chore/<descricao>` | `develop` | PR para `develop` | Documentação ou manutenção. |
| `hotfix/<descricao>` | Branch de produção | PR para produção e depois sincronização com `develop` | Correção urgente em produção. |

Use descrições curtas em kebab-case, por exemplo `feature/cadastro-cliente` ou  
`fix/validacao-data`. Se houver identificador de tarefa, inclua-o de forma  
consistente, por exemplo `feature/123-cadastro-cliente`.

### Procedimento obrigatório para o agente

# 

1.  Antes de cada tarefa que altere arquivos, releia este guia, consulte o  
    estado local e crie uma branch específica a partir de `develop` para mudanças  
    normais ou da branch de produção para um hotfix. Use o prefixo correspondente  
    à tarefa na tabela acima. Não trabalhe diretamente nas branches permanentes.
2.  Se já houver alterações locais, inclusive na área de staging, não as  
    descarte, inclua no commit ou mova automaticamente. Se impedirem trocar de  
    branch ou não for possível separar os arquivos da tarefa, pare e peça  
    orientação. Se a branch de origem não  
    existir em um repositório com histórico, solicite orientação em vez de  
    adivinhar sua base.
3.  Faça a alteração, execute as verificações pertinentes e revise o diff e o  
    conteúdo a ser incluído. Faça commit apenas dos arquivos da tarefa, com  
    mensagem Conventional Commit; não inclua segredos nem modificações alheias.  
    Se a identidade do Git não estiver configurada ou o commit falhar, informe o  
    bloqueio sem inventar identidade nem ocultar a falha. Não faça commit de uma  
    implementação incompleta como se estivesse validada.
4.  Quando couber um PR e houver destino GitHub e autorização para publicar,  
    envie a branch e crie um PR para a branch de destino indicada na tabela.  
    Não faça merge nem promova para produção sem autorização. Se não for possível  
    publicar ou abrir o PR, mantenha o commit local e informe a pendência.  
    Não verifique nem configure remote como pré-requisito para o trabalho local;  
    o desenvolvedor humano cuida dessa configuração.

Em um repositório recém-inicializado sem commits, não existe ainda uma  
branch-base para PR. Crie uma branch de tarefa órfã, por exemplo  
`feature/esqueleto-inicial`, implemente e valide a base e faça nela o primeiro  
commit, sem adicionar arquivos preexistentes alheios à tarefa. Depois, crie  
localmente `main` e `develop` apontando para esse commit inicial e informe que  
ele é a base comum inicial, sem PR de conteúdo para essas branches. Não envie  
essas branches nem dispare deploy automaticamente: o desenvolvedor configura o  
remote e a publicação inicial. Se houver arquivos preexistentes cuja inclusão  
ou exclusão seja incerta, peça orientação antes do primeiro commit.

### Fluxo de integração e publicação

# 

1.  Atualize a branch de origem quando isso for possível e crie uma branch curta  
    para cada mudança. Com destino e autorização disponíveis, envie-a ao GitHub  
    e abra um PR para `develop`.
2.  O PR deve explicar objetivo, impacto, validação, migração e rollback quando  
    aplicáveis; outra pessoa revisa, os checks passam e só então ocorre o merge.  
    A proteção deve impedir push direto e bypass não autorizado nas branches  
    permanentes. O merge em `develop` dispara deploy em desenvolvimento.
3.  Após validar o que será publicado, abra PR de `develop` para a branch de  
    produção, revise as alterações e faça o merge. Esse push dispara o deploy  
    de produção, sujeito às proteções configuradas.
4.  Em correção urgente, abra `hotfix/` a partir da produção, valide e faça PR  
    para produção. Depois incorpore a branch de produção em `develop` por PR,  
    para que a correção não se perca na próxima promoção.
5.  Para preservar a ancestralidade entre as branches permanentes, use merge  
    commit nos PRs entre `develop` e produção e na sincronização do hotfix.  
    PRs de branches temporárias podem usar squash merge, conforme a política  
    da equipe. Nunca reescreva o histórico compartilhado sem acordo explícito.

Exemplo local de início de uma tarefa:

```sh
git switch develop
git switch -c feature/123-cadastro-cliente
# Faça e valide as alterações; revise o diff antes do commit.
git add <arquivos-revisados>
git commit -m "feat(cliente): adicionar cadastro"
```

O comando `git add <arquivos-revisados>` é ilustrativo: substitua pelo caminho  
dos arquivos conferidos e não adicione `.env`, chaves ou alterações alheias.  
Abrir PR, enviar branches, criar tags e publicar são ações distintas e dependem  
da autorização e das condições descritas acima.

### Mensagens de commit e versões

# 

Use Conventional Commits: `tipo(escopo): descrição`. O escopo é opcional;  
escreva a descrição em português, curta, no imperativo ou infinitivo, sem  
ponto final. Use um commit para uma alteração lógica e explique o motivo e o  
impacto no corpo quando necessário.

| Tipo | Uso | Exemplo |
| --- | --- | --- |
| `feat` | Funcionalidade | `feat(cliente): adicionar cadastro` |
| `fix` | Correção | `fix(auth): validar token expirado` |
| `docs` | Documentação | `docs(api): explicar configuração local` |
| `refactor` | Reorganização sem mudança intencional de comportamento | `refactor(usuario): simplificar mapeamento` |
| `test` | Testes | `test(health): validar resposta publica` |
| `build` | Build e dependências | `build: atualizar typescript` |
| `ci` | Pipelines | `ci: validar build no pull request` |
| `chore` | Manutenção que não se enquadra nos demais tipos | `chore: atualizar configuracao do editor` |

Para uma alteração incompatível, use `!` após o tipo/escopo ou um rodapé  
`BREAKING CHANGE: descrição`, explicando a migração necessária. No título de PR  
que será incorporado por squash, siga o mesmo padrão, pois ele normalmente  
origina a mensagem do commit.

Para versões publicadas, adote SemVer `MAJOR.MINOR.PATCH`: incremente `MAJOR`  
para incompatibilidades, `MINOR` para funcionalidades compatíveis e `PATCH`  
para correções compatíveis. Combine a política para versões `0.x` com a equipe.  
Após uma publicação validada, registre uma tag anotada `vX.Y.Z` no commit  
efetivamente publicado e mantenha notas de versão com mudanças e migrações.  
Tags não disparam deploy neste fluxo e sua criação/envio requer autorização.

Em caso de falha, registre o incidente e prefira um PR com `git revert` do  
commit problemático, seguido pelo fluxo de validação e deploy da branch  
afetada; uma correção urgente pode seguir o fluxo de `hotfix/`. Não use  
`reset --hard` ou force push em branches compartilhadas como procedimento de  
rollback. Reverter código não desfaz automaticamente migrações ou dados:  
planeje a reversão de banco e sua compatibilidade antes da implantação.