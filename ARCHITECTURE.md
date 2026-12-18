# Architecture

Nest monorepo (ESM, Vitest, Prisma + Postgres). The conventions come from the author's
[nest-blog](https://github.com/Ivan-Kashuba/nest-blog) (feature folders, CQRS, controller → use case →
repository layering, split command/query repositories), minus the parts that did not age well
(see [Deliberately not copied](#deliberately-not-copied)). **Follow this file when adding code; update it when a rule changes.**

## Repository layout

```
apps/
  api/            HTTP API (port 3000). Entry: apps/api/src/main.ts
  files/          Files microservice (TCP, port 4001). Entry: apps/files/src/main.ts
libs/
  common/         @app/common     framework-agnostic helpers (pagination). No Nest providers.
  contracts/      @app/contracts  message patterns + payload types shared by api and microservices
  database/       @app/database   PrismaModule/PrismaService + re-exported Prisma types
prisma/           schema.prisma, migrations/, seed.ts   (config: prisma.config.ts)
nest-cli.json     monorepo projects (builder: rspack)
```

- Import libs through aliases (`@app/common`, `@app/contracts`, `@app/database`), never through relative `../../libs`.
- Apps never import from each other. Anything two apps share goes to a lib; between services it is a **contract** in `@app/contracts`.
- `libs/database/src/generated` is the Prisma client: generated (`npm run prisma:generate`, also on `postinstall`), git-ignored, never edited.
- A new service: `npx nest g app <name>`, then add its contract to `@app/contracts`.
- Relative imports end in `.js` (ESM). Aliased imports (`@app/...`) do not.

## Layers inside a feature

One folder per feature (`users/`), never per technical layer. Inside:

```
users/
  api/              HTTP edge: controller + models/input (zod schemas) + models/output (response types)
  application/      use-cases/: one file per command (command class + handler); services only for shared orchestration
  domain/           entities and business rules; plain TypeScript, no Nest/Prisma imports
  infrastructure/   repositories (write) and query repositories (read); the only code that touches Prisma
  users.module.ts
```

Dependency direction: `api → application → domain`, `application → infrastructure`. The domain imports nothing from the others.

### Controllers (`api/`)
- HTTP only: declare the route, validate input with a schema, then **send a command** (writes) or **call a query repository** (reads). No business rules, no Prisma.
- Validate every input with zod through `@Body({ schema })`, `@Query({ schema })`, `@Param('id', { schema })` (`StandardSchemaValidationPipe` is global in `main.ts`). One schema per use case; the type is `z.infer`.
- Input models are `*.input.ts`, output models `*.output.ts`. Never return Prisma rows or domain objects: map to an output model (no leaking of internal fields).
- Status codes explicit: POST create → 201 with the created resource, DELETE → 204 via `@HttpCode`.
- Errors: throw Nest HTTP exceptions (`NotFoundException`, `ConflictException`, ...) from controllers and handlers.
- Ids are validated (`z.uuid()`) before they reach the DB, so a malformed id is a 400, not a 500.

### Use cases / CQRS (`application/`)
- **Commands change state** (`CreateUserCommand` + `CreateUserHandler`, in one file `create-user.handler.ts`). Commands are plain immutable classes (`readonly` constructor params), already validated at the edge.
- **Queries read state.** Simple reads skip the bus: the controller calls the query repository directly (this is what nest-blog does, and it avoids a handler that only forwards). Use a `QueryBus` query when a read has real logic or is called from a microservice.
- A handler = one use case = one reason to change. It loads domain objects through the repository, applies rules, persists, returns an id/void (not a view model). The controller builds the response via the query repository.
- Handlers own cross-entity rules and uniqueness checks. Also rely on DB unique indexes and translate the violation (`P2002` → 409), since check-then-insert races.
- Handlers are registered in the feature module's `providers`; the module imports `CqrsModule`.
- Cross-feature calls go through the command/query bus or an exported service, never by importing another feature's repository.

### Domain (`domain/`)
- Business invariants and normalisation live here (`User.create` lowercases the email). Framework-free, so unit-testable with no mocks.
- Repositories return domain objects (`User.restore(row)`), not Prisma types.

### Repositories (`infrastructure/`)
- **Two repositories per feature** (CQRS read/write split):
  - `XRepository` (write side): `findById`, `create`, `update`, `delete`; returns domain objects/ids.
  - `XQueryRepository` (read side): pagination, filters, sorting, joins; returns output models directly, skipping the domain.
- Repositories are concrete injectable classes: no interface + string token per class (YAGNI; Prisma is the abstraction). Use an abstract-class port only where a real second implementation is planned (e.g. `FileStorage` in the files app).
- Prisma only, no raw SQL string interpolation. If raw SQL is unavoidable use `$queryRaw` tagged templates (parameterised).
- Multi-statement writes use `prisma.$transaction`.
- Select only what you need (`select`), paginate every list (`take` ≤ 100), always `orderBy` with pagination, and `count` in parallel with `findMany`.
- Deleting by id uses `deleteMany` and checks `count`, so "not found" is not an exception from Prisma.

## Cross-cutting rules

- **Config**: `@nestjs/config` with a zod `envSchema` per app (`config/env.ts`); the app fails at boot on a bad env. Read via `ConfigService.getOrThrow`, never `process.env` in feature code. `.env` is git-ignored; `.env.example` is the contract.
- **Modules**: one per feature; export only what others inject; no `@Global()`, no catch-all `SharedModule`. Infra modules (`DatabaseModule`) are imported explicitly where needed.
- **Pagination**: `paginationQuerySchema` + `toPaginated` from `@app/common`; response shape `{ pagesCount, page, pageSize, totalCount, items }`.
- **Naming**: files `kebab-case.<role>.ts` (`users.controller.ts`, `create-user.handler.ts`, `users.query-repository.ts`); classes `UsersController`, `CreateUserCommand`; input/output models `*InputModel` / `*OutputModel`.
- **Typing**: `strict` is on; no `any` (oxlint allows it, don't use it); `import type` for types that are not injected (injected classes need value imports or DI metadata is lost).
- **Logging**: `new Logger(Class.name)` per class; never log secrets or full payloads.
- **Shutdown**: `app.enableShutdownHooks()` in every `main.ts` (Prisma disconnects in `onModuleDestroy`).
- **Security**: whitelist input via zod objects (unknown keys are stripped), never spread a body into a Prisma `data`; auth, when added, is a global guard with `@Public()` opt-out (`nestjs-auth` skill).

## Microservices

- Transport: TCP (`@nestjs/microservices`) for now. Swap in `main.ts` + the client module without touching handlers.
- **Contract first**: patterns and payload/response types live in `@app/contracts` (`FilesPattern`, `CreateUploadUrlRequest`, ...).
- **Caller side** (api): a `*Client` class in `infrastructure/` wraps the `ClientProxy`, adds `timeout(...)`, and is the only place that knows the service exists. Controllers/handlers use the client, not `ClientProxy`.
- **Service side**: `@MessagePattern` controllers are the transport edge, equivalent to HTTP controllers: validate `@Payload({ schema })`, dispatch to the Command/Query bus, no logic.
- Microservices own their data. The Files service has no DB access to the API's tables; it exchanges ids/keys.

### Files service
- Hexagonal at the edge: `FileStorage` (abstract class = DI token) is the port; `MockFileStorage` is the current adapter and returns fake pre-signed URLs.
- To go live with AWS: add `S3FileStorage extends FileStorage` (using `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`), read `AWS_REGION`/`S3_BUCKET` through the `envSchema`, and change the one provider line in `files.module.ts`. Handlers, controller and the API stay untouched. Use the default AWS credential chain / IAM role, never keys in code.
- Object keys are generated server-side (`<uuid>/<sanitised name>`); never use a client path as a key.
- API surface (via api): `POST /api/v1/files/upload-url`, `GET /api/v1/files/download-url?key=`.

## Database (Prisma + Postgres)

- Schema in `prisma/schema.prisma`; tables are `snake_case` via `@@map`, ids are `uuid(7)` (time-ordered), every model has `createdAt`/`updatedAt`.
- Local DB: `npm run db:up` (docker compose, host port **5433**). Then `npm run prisma:migrate` (creates + applies a migration and generates the client) and `npm run prisma:seed`.
- Every schema change = a migration committed to git. Production uses `npm run prisma:deploy`; never `migrate dev` or `db push` there.
- Prisma 7: the client needs a driver adapter (`@prisma/adapter-pg`, set up in `PrismaService`); the connection URL for the CLI lives in `prisma.config.ts`.

## Testing

- Unit tests `*.spec.ts` beside the code (Vitest, `vi.fn()`): handlers with a mocked repository, domain classes plainly.
- e2e tests `apps/<app>/test/*.e2e-spec.ts` run the real module against the local Postgres (`npm run test:e2e`). They create unique data (timestamped emails) and clean up after themselves.
- Test the behaviour you change; add a test per business rule (conflict, not-found, normalisation), not per getter.

## Commands

| Task | Command |
| --- | --- |
| Start DB | `npm run db:up` |
| Migrate / seed | `npm run prisma:migrate` / `npm run prisma:seed` |
| Run api (watch) | `npm run start:dev:api` |
| Run files (watch) | `npm run start:dev:files` |
| Run all in Docker | `docker compose up --build` |
| Build all | `npm run build` |
| Unit / e2e / lint | `npm test` / `npm run test:e2e` / `npm run lint` |

## Recipe: add a feature (e.g. `posts`)

1. `prisma/schema.prisma`: add the model → `npm run prisma:migrate -- --name add_posts`.
2. `apps/api/src/posts/` with `api/`, `application/use-cases/`, `domain/`, `infrastructure/`, `posts.module.ts`.
3. Zod input schemas + output types; controller; command handlers; `PostsRepository` + `PostsQueryRepository`.
4. Register the handlers/repos in the module, add `PostsModule` to `AppModule`.
5. Unit-test the handlers, add an e2e for the happy path and the main failure.

## Deliberately not copied

From nest-blog, intentionally left behind:
- Raw SQL built by string interpolation (SQL injection) → Prisma / tagged `$queryRaw`.
- Per-repository interface + string token to switch Mongo/Postgres at runtime → one concrete repo per feature.
- Validation inside handlers via `class-validator` + `plainToClass` on commands → validate once at the edge with zod; commands are plain data.
- A hand-rolled `HttpExceptionFilter` that rewrites every 400 → Nest's default error body (add one global filter only if a contract fixes another shape).
- Business objects typed as ORM documents (`TUserDocument`) leaking into services → domain classes.
- Passwords hashed with a sync `bcrypt` call in the request path and string-concatenated filters → when auth is added, follow the `nestjs-auth` skill (async, timing-safe).
