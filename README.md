# Car Project

Aplicação web para **editar fotos de veículos com IA**. O usuário faz login, envia a foto do carro e conversa com a IA pedindo alterações: trocar a cor da pintura, colocar outras rodas, rebaixar, adicionar adesivos, mudar o cenário. A cada mensagem, a IA devolve uma nova versão da imagem, partindo da última edição.

## Como funciona

```
Navegador (React)
   │  1. login (Keycloak, PKCE)
   │  2. POST /conversations          (foto)          ──► salva imagem, cria conversa
   │  3. POST /conversations/{id}/messages (prompt)   ──► valida prompt ──► edita imagem ──► devolve nova imagem
   ▼
Backend (Spring Boot) ── valida JWT com as chaves públicas do Keycloak
   ├─ PostgreSQL (conversas e imagens)
   └─ OpenAI
        ├─ classificador: o pedido é sobre edição do veículo?
        └─ gpt-image-2: gera a imagem editada
```

- **Autenticação:** o front faz login no Keycloak e envia o token em `Authorization: Bearer ...`. O backend atua como *OAuth2 Resource Server*: não faz login, só valida a assinatura, a expiração e o issuer do JWT.
- **Validação do prompt:** antes de gastar uma geração de imagem, um `ChatClient` classifica o pedido. Pedidos que não são de edição automotiva recebem `422 Pedido fora do contexto`.
- **Histórico de imagens:** cada edição vira uma nova `Image`, ligada à conversa por `ConversationImage`. A imagem "atual" é a última da conversa, e é ela que a próxima edição usa como base.
- **Erros:** o backend responde no formato `ProblemDetail` (`title`, `detail`, `status`), e o front mostra o `detail` para o usuário.

## Stack

| Camada | Tecnologias |
|---|---|
| Front | React 19, Vite, React Router, `keycloak-js`, nginx (no container) |
| Backend | Java 21, Spring Boot 4.2, Spring Security (Resource Server), Spring Data JPA, Spring AI 2.1 (OpenAI) |
| Edição de imagem | [`ai-image-edit`](https://github.com/NicolasBrum/ImageEditAi), lib própria (jar em `backend/libs/`) |
| Autenticação | Keycloak (realm `car_project`, client `car-frontend`) |
| Banco | PostgreSQL 17 |
| Infra | Docker Compose |

## Estrutura

```
car_project/
├── backend/            API Spring Boot
│   ├── libs/           jar da lib ai-image-edit (ainda não publicada)
│   └── src/main/java/brum/nicolas/backend/
│       ├── config/       segurança, CORS, ChatClient, edição de imagem
│       ├── controllers/  ConversationController
│       ├── services/     ConversationService, PromptValidationService
│       ├── entities/     Conversation, Image, ConversationImage
│       └── exceptions/   exceções e handler global (ProblemDetail)
├── frontend/           SPA React
│   └── src/
│       ├── pages/      Home (upload + sidebar), Chat
│       ├── hooks/      useMessages (estado da conversa)
│       └── scripts/    api.js (fetch com token), keycloak.js
└── docker-compose.yaml Keycloak + bancos + backend + front
```

## API

Todas as rotas exigem `Authorization: Bearer <token do Keycloak>`.

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| `POST` | `/conversations` | `multipart/form-data` com o campo `image` (JPG/PNG, até 20 MB) | `201 { "id": 1 }` |
| `POST` | `/conversations/{id}/messages` | `{ "prompt": "pinte o carro de vermelho" }` | `200 { "image": "<base64>", "mediaType": "image/png" }` |

Erros possíveis: `401` (token ausente ou inválido), `404` (conversa não encontrada), `422` (pedido fora do contexto), `502` (o modelo não devolveu imagem).

## Como usar

### Pré-requisitos

- Docker com Docker Compose
- Uma chave da API da OpenAI com acesso ao `gpt-image-2`
- Para rodar fora do Docker: Java 21 e Node 24

### 1. Chave da OpenAI

Crie um arquivo `.env` na raiz (ele já está no `.gitignore`):

```env
API_KEY=sk-...
```

Também funciona definir `API_KEY` como variável de ambiente do sistema.

### 2. Subir tudo com Docker

```powershell
docker compose up -d --build
```

| Serviço | Endereço |
|---|---|
| Front | http://localhost:5173 |
| Backend | http://localhost:8081 |
| Keycloak (admin: `admin` / `admin`) | http://localhost:8080 |
| Banco da aplicação | `localhost:5433` (`postgres` / `admin`, base `car_project`) |

> As portas 5173 e 8081 são as mesmas do modo de desenvolvimento. Pare o `npm run dev` e o backend local antes de subir os containers.

### 3. Configurar o Keycloak (só na primeira vez)

O realm ainda não é importado automaticamente. Em http://localhost:8080, entre com `admin` / `admin` e:

1. Crie o realm **`car_project`**.
2. Em *Clients*, crie o client **`car-frontend`**:
   - *Client authentication*: **Off** (client público)
   - *Standard flow*: **On**
   - *Valid redirect URIs*: `http://localhost:5173/*`
   - *Valid post logout redirect URIs*: `http://localhost:5173/*`
   - *Web origins*: `http://localhost:5173`
   - *Home URL*: `http://localhost:5173/` (usado pelo link "voltar" da página de conta)
3. Crie um usuário em *Users*, defina a senha em *Credentials* e preencha nome, sobrenome e e-mail. Se preferir, ative *User registration* em *Realm settings → Login* para permitir cadastro pela tela de login.

### 4. Usar

1. Acesse http://localhost:5173 e faça login.
2. Escolha uma foto JPG ou PNG do carro e clique em **Enviar**.
3. No chat, descreva a edição, por exemplo: *"troque as rodas por rodas pretas aro 20"*.
4. Para mudar o seu nome, use **Editar perfil** na sidebar. Isso abre a página de conta do Keycloak.

## Desenvolvimento local (sem os containers da aplicação)

Suba só o Keycloak pelo compose e rode o backend e o front na máquina:

```powershell
docker compose up -d keycloak
```

**Backend.** Precisa de um PostgreSQL em `localhost:5432` com a base `car_project` (usuário `postgres`, senha `admin`; veja `application.properties`). Também precisa da lib `ai-image-edit` instalada no `~/.m2`:

```powershell
cd backend
.\mvnw install:install-file "-Dfile=libs/ai-image-edit-0.1.0-SNAPSHOT.jar" "-DpomFile=libs/ai-image-edit-0.1.0-SNAPSHOT.pom"
.\mvnw spring-boot:run
```

**Front:**

```powershell
cd frontend
npm install
npm run dev
```

### Variáveis de configuração

| Variável | Onde | Padrão |
|---|---|---|
| `API_KEY` | backend | (obrigatória) |
| `CORS_ALLOWED_ORIGINS` | backend | `http://localhost:5173` |
| `KEYCLOAK_ISSUER_URI` | backend | `http://localhost:8080/realms/car_project` |
| `SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI` | backend | descoberto pelo issuer. No Docker aponta para `keycloak:8080`, porque o `iss` do token é `localhost:8080` (o endereço que o navegador usa), mas dentro da rede do Docker o Keycloak é `keycloak`. |
| `VITE_API_URL` | front (build) | `http://localhost:8081` |
| `VITE_KEYCLOAK_URL` | front (build) | `http://localhost:8080` |

## O que precisa melhorar

### Segurança

- [ ] **Conversas sem dono.** Qualquer usuário logado pode mandar mensagem na conversa de outro, é só trocar o `id` na URL. A `Conversation` deveria guardar o `sub` do token, e o backend deveria conferir o dono em cada chamada.
- [ ] **Senhas de desenvolvimento versionadas** (`admin` no `application.properties` e no `docker-compose.yaml`). Elas deveriam vir do `.env`.
- [ ] **Sem limite de uso.** Cada mensagem gera chamadas pagas à OpenAI. Falta um limite (rate limit ou cota) por usuário.
- [ ] O backend não valida o tipo real do arquivo enviado: o filtro de JPG/PNG existe só no front.

### Infraestrutura

- [ ] **Realm do Keycloak não versionado.** A configuração é manual. Exportar o realm para um JSON e subir o Keycloak com `--import-realm` resolveria isso.
- [ ] O Keycloak usa a tag `latest` e o modo `start-dev`. A versão deveria ser fixa, e o modo `start` deveria ser usado fora do ambiente local.
- [ ] **Lib `ai-image-edit` copiada como jar** em `backend/libs/`. Ela precisa ser copiada de novo a cada mudança. O ideal é publicar a lib (JitPack ou Maven Central) e depender dela normalmente.
- [ ] O schema do banco é gerado pelo Hibernate (`ddl-auto=update`). O ideal é usar migrações com Flyway ou Liquibase.
- [ ] Falta healthcheck no backend e no Keycloak no compose.
- [ ] O `package.json` da raiz está vazio e sobrou de algum teste. O `frontend/README.md` ainda é o template do Vite.

### Arquitetura e desempenho

- [ ] **Imagens salvas como bytes no Postgres** e devolvidas em base64 dentro do JSON. Isso deixa o banco e as respostas pesados. O ideal é guardar as imagens num storage de objetos (S3 ou MinIO) e devolver URLs.
- [ ] **Edição síncrona.** A requisição fica aberta enquanto o modelo gera a imagem, o que pode levar dezenas de segundos. Um job assíncrono com polling ou SSE resolveria isso e permitiria mostrar o progresso.
- [ ] Toda mensagem faz duas chamadas ao modelo: a classificação e a edição. Dá para avaliar um modelo mais barato para o classificador.

### Funcionalidades

- [ ] Listar e reabrir conversas anteriores. Hoje não existe `GET`, e a conversa se perde quando a página recarrega.
- [ ] Baixar a imagem gerada e desfazer uma edição (voltar para a imagem anterior).
- [ ] Usar as roles do Keycloak (por exemplo, `admin`) para autorização no backend.

### Qualidade

- [ ] **Sem testes.** Só existe o `contextLoads`, e ele depende de banco e da `API_KEY`. Faltam testes de serviço com o modelo mockado, testes de controller com `spring-security-test` e testes do front.
- [ ] Falta CI (build, lint e testes a cada push).
