# AGENTS.md

Guidance for AI coding agents working in this repo. Read this before exploring; it should save you most of the discovery work.

## What this is

**MTYM** (Moroccan Tournament of Young Mathematicians, run by Math&Maroc, `mathmaroc.org`) is a competition platform. Students sign up, submit an **application**, form **teams** (4-letter **quadrigram**), fill **participant details** (guardian, health, shuttle, workshops), upload documents (parental authorization, code of conduct), and during the **regional tournament** upload intermediate/final **reports** and **presentations** and rank problems. Organizers and jury review applications and teams from an admin back-office.

Most UI copy is in **French**. Code and comments are in English.

## Monorepo layout

pnpm workspaces + Turborepo. Node **22.x** (`.nvmrc`, `engine-strict=true`), pnpm 9.

| Path | Package | Role | Status |
|---|---|---|---|
| `apps/api` | `api` | NestJS 10 REST API, TypeORM + **PostgreSQL**, MinIO/S3, mail | **Active** |
| `apps/front` | `front` | Next.js **16** / React **19** public site + participant portal, **and** the Payload CMS 3 admin at `/admin` | **Active** (most changes land here) |
| `apps/admin` | `admin` | Old standalone Next 14 admin (port 3001) | **Legacy**: replaced by the Payload admin in `apps/front`. Don't add features here |
| `packages/ui` | `@mdm/ui` | shadcn-style Radix + Tailwind components, Storybook (`pnpm --filter @mdm/ui dev`, port 6006). Exports TS source; also exports the shared `tailwind.config` preset | Active |
| `packages/shared` | `@mdm/shared` | Constants and option lists (cities, regions, education levels…) shared by **API and front**. **Compiled to `dist/` (CommonJS)** | Active |
| `packages/types` | `@mdm/types` | Frontend TS types (`User`, `Team`, `Option`). Source-only | Active |
| `packages/utils` | `@mdm/utils` | `cn()` and small helpers. Source-only | Active |
| `packages/hooks` | `@mdm/hooks` | A few React hooks | Active, small |
| `packages/forms` | `@mdm/forms` | Not imported anywhere | Dead |
| `packages/config` | `@headstart/config` | Shared prettier config | Minor |
| `packages/plugin-manager`, `plugins/faq` | `@headstart/*` | Experimental Nest plugin system | **Dormant**: `enabledPluginModules = []` in `apps/api/src/main.ts`. FAQ now lives in Payload |

### Gotcha: `@mdm/shared` must be built
The API consumes `@mdm/shared` from `dist/`. After editing `packages/shared/src/**`, run:
```sh
pnpm --filter @mdm/shared build
```
(`prepare` builds it on `pnpm install`.) The other `@mdm/*` packages are consumed as TS source and need no build.

## Running locally

```sh
pnpm install
cp apps/api/.env.example apps/api/.env      # and apps/front/.env.example -> apps/front/.env
pnpm start:db                                # docker compose (apps/api/docker-compose.yaml)
cd apps/api && pnpm migration:run
pnpm dev                                     # turbo: all `dev` scripts in parallel
```

| Service | Port |
|---|---|
| front (Next + Payload admin at `/admin`) | 3000 |
| admin (legacy) | 3001 |
| API | `API_PORT` (default 5000; local `.env` files often use 4000) |
| Postgres (`mtym_db`) | 5432 |
| MinIO S3 (`mtym_s3`) / console | 9000 / 9001 |
| pgAdmin | 8080 |

Run a single app with `pnpm --filter front dev`, `pnpm --filter api dev`, and so on.

## Architecture: how the pieces talk

```
Browser ──► apps/front (Next 16)
              ├─ app/(frontend)/…   participant site; calls API via app/api/*Api.ts
              ├─ app/(payload)/…    Payload admin (/admin) + custom views that also call the API
              └─ Payload's own DB:  SQLite (DATABASE_URL=file:./payload.db), CMS content only
                          │
                          ▼  fetch(NEXT_PUBLIC_API_ENDPOINT + path, credentials: 'include')
            apps/api (NestJS) ──► PostgreSQL (all competition data)
                              ──► MinIO/S3 (uploads via presigned URLs)
                              ──► SMTP (nodemailer + handlebars templates)
```

**Two databases.** Competition data (users, applications, teams, reviews, reports, participant details) lives in **Postgres via the API**. Payload's SQLite holds only CMS content and admin accounts: collections `Users` (admins and jury), `Media`, `Faq`, `FaqCategories`, `Organizers`, `OrganizerCategories`, `OrganizerPhotos`, `Partners`, `PartnerCategories`, `PartnerLogos`.

**API base URL.** Every Nest controller is prefixed `mtym-api/…` (except the dormant `plugins`). `NEXT_PUBLIC_API_ENDPOINT` must therefore include it (e.g. `http://localhost:4000/mtym-api`), and frontend paths are written without it (`'/teams'`, `'/auth/refresh'`).

### Auth (two independent systems)
- **Participants**: the API issues JWTs in httpOnly cookies `access_token` (1h) and `refresh_token` (7d) (`apps/api/src/modules/auth/`). Strategy name `'jwt'` → `UserGuard`. The cookie domain is `.mathmaroc.org` in production.
  - `apps/front/proxy.ts` (the Next 16 replacement for `middleware.ts`) guards `/profile`, `/application` and `/team`, and refreshes expired access tokens through `POST /auth/refresh`.
- **Admins and jury**: log in through **Payload** at `/admin`, which sets the `payload-token` cookie. The API validates it with strategy `'payload-jwt'` (`AdminJwtStrategy`), using `sha256(PAYLOAD_SECRET).slice(0,32)` as the key. **`PAYLOAD_SECRET` must be identical in `apps/api/.env` and `apps/front/.env`.** → `AdminGuard`.
- `AuthGuard` = user **or** admin. Pick the guard deliberately on every new endpoint: `UserGuard` / `AdminGuard` / `AuthGuard`.
- **Jury** = a Payload user with `jury: true` (saved to the JWT). Jury members see only Teams. All collections are hidden for jury in `payload.config.ts`. See also `app/(payload)/components/JuryPageAccess.tsx` and `HideFromJury.tsx`.
- `POST /auth/impersonate` (AdminGuard) lets an admin log in as a participant.

## apps/api (NestJS)

- Entry points:
  - `src/main.ts`: HTTP; global `ValidationPipe({transform:true})` and `ClassSerializerInterceptor`; CORS limited to `FRONTEND_URL` and `ADMIN_URL`.
  - `src/main-cli.ts`: `nest-commander` CLI.
- Config: `src/config/*.config.ts` (`registerAs('database' | 'jwt' | 's3' | 'smtp' | 'payload' | 'app')`), loaded globally.
- Modules in `src/modules/<name>/` follow the layout `controllers/`, `services/`, `dto/`, `entities/`, `<name>.module.ts`. Modules: `auth`, `user`, `admin-user`, `application` (+ review and status), `team` (+ access-code, review, report, membership), `participant-details`, `media`, `mail`, `excel` (exports via exceljs), `plugin`.
- Imports use **`src/...` absolute paths** (e.g. `import { User } from 'src/modules/user/entities/user.entity'`).
- Entities: TypeORM decorators, enums declared next to the entity, a `constructor(partial)` with `Object.assign`. Responses wrap users in `SerializedUser`/`Serialized*` classes to strip sensitive fields; keep doing this.
- DTOs use `class-validator`. Validation is the API's job; the front's zod schemas (`apps/front/app/schemas/`) are UX only.
- TS is loose (`strictNullChecks: false`, `noImplicitAny: false`).

### Database migrations (TypeORM, `synchronize: false`)
Run from `apps/api`:
```sh
pnpm migration:generate --name=add-something   # diff entities vs DB → db/migrations/<ts>-add-something.ts
pnpm migration:create   --name=add-something   # empty migration
pnpm migration:run | migration:revert | migration:show
```
- The DataSource for the CLI is `db/typeorm.config.ts`. It reads `apps/api/.env`.
- `db/old_migrations/` is historical and squashed; **don't touch it or add files there**.
- Every entity change needs a migration with a working `down()`. Postgres enums are altered by rename → create → cast → drop (see `1790807444074-add-presentation-upload.ts`).

### One-off scripts and commands
- `src/scripts/<file>.ts`: standalone data scripts using the `db/typeorm.config` DataSource. Run them with `npm run script --file=<file>` (no `.ts`). Write them **idempotent**, with a header comment explaining why the script exists.
- `src/modules/*/commands/*.command.ts`: nest-commander commands that have DI access to services. Run them with `pnpm command:dev <name>` (dev) or `pnpm command <name>` (prod, from `dist`). Example: `pnpm update-team-statuses`.

## apps/front (Next 16 + Payload 3)

- Route groups:
  - `app/(frontend)/`: public pages (`(static)/…`) and participant flows (`application/`, `team/`, `participant-details/`, `profile/…` including `profile/regional-tournament`).
  - `app/(payload)/`: Payload admin. Custom admin views under `views/{applications,teams,users}` are registered in `payload.config.ts → admin.components.views`. Views are server components that forward the request cookie to the API (`(await cookies()).toString()`) and render a `*.client.tsx` table built with `@tanstack/react-table`.
  - `app/(maintenance)/`: maintenance page. Toggle it with `maintenanceMode` in `proxy.ts`.
- API client: `app/api/ApiMethods.ts` (a fetch wrapper). Add endpoints in the matching `app/api/<Domain>Api.ts`. On server components, pass the `cookie`.
- State: jotai atoms in `app/store/` (`admin/` for admin tables). Forms: react-hook-form + zod (`app/schemas/`).
- Aliases: `@/app/*` and `@payload-config`. Tailwind uses `packages/ui/tailwind.config` as a preset.
- `next.config.js` has `typescript.ignoreBuildErrors: true`, and there are about 35 **pre-existing** TS errors (many in `packages/ui`). Don't count on the build to catch type errors: check that your change doesn't **add** errors (`cd apps/front && npx tsc --noEmit | grep -c "error TS"`).
- **Phase toggles are hard-coded.** Opening or closing uploads and sections, such as parental authorization, code of conduct, intermediate/final reports and ranking, is done by flipping booleans (`canUpload`, `canEdit`…) in components under `profile/regional-tournament`. Application closure uses `NEXT_PUBLIC_CLOSE_APPLICATIONS`. These are UI-only, so check whether the API also needs to enforce the closure.

### Payload specifics (run from `apps/front`)
- Changing a collection in `collections/*.ts`:
  1. Create a migration: `pnpm payload migrate:create <name>`. Migrations go to `migrations/`, and `migrations/index.ts` must list them.
  2. Apply it: `pnpm payload migrate`.
  3. Regenerate types: `pnpm payload generate:types` (output: `payload-types.ts`, committed).
- Adding or renaming custom admin components referenced by path string in `payload.config.ts`: run `pnpm generate:importmap` to regenerate `app/(payload)/admin/importMap.js` (committed). Note: the script calls `nvm exec 20`.
- Uploads go to MinIO when `MINIO_ENDPOINT` is set, otherwise to local disk. Email uses ZeptoMail SMTP when `SMTP_PASSWORD` is set, otherwise it is logged to the console.
- `payload.db`, `front.db` and `*.bak*` are git-ignored local data. **Never commit them.**

## Verification

| Check | Command | Notes |
|---|---|---|
| API typecheck | `cd apps/api && npx tsc --noEmit` | Clean today, about 2s. Must stay clean |
| API build | `pnpm --filter api build` | |
| Front typecheck | `cd apps/front && npx tsc --noEmit` | About 35 pre-existing errors. Don't add more |
| Front lint | `pnpm --filter front lint` | |
| API unit tests | `cd apps/api && npx jest` | **Currently broken**: Jest has no `moduleNameMapper` for `src/…` imports, so all 5 suites fail on module resolution. There is no CI |
| Format | `pnpm format` / `pnpm --filter api format` | Prettier |

## Production and deployment

- Domains:
  - `mtym.mathmaroc.org`: front and the Payload admin.
  - `api.mathmaroc.org`: API. Cookies are scoped to `.mathmaroc.org`, which is why admin and participant sessions work across subdomains.
  - `s3.mathmaroc.org`: MinIO.
- The API runs under **pm2** as `mtym_api` (`pnpm --filter api build && node dist/src/main`). Infra: `apps/api/docker-compose.prod.yaml` runs Postgres, MinIO (with the bucket created and given an anonymous read policy), pgAdmin, and daily `pg_dump` backups to `/root/backups`.
- `scripts/rollback-migrate-redeploy.sh` restores a dump, runs migrations and backfills, then restarts pm2. It **drops the production DB**, so never run it unless asked.
- There is no CI/CD config in the repo. Deploys are manual.

## Working conventions

- Branch off `main` and open PRs on GitHub (`aelkhamsi/…`). Commit style is conventional-ish: `feat:`, `fix:`, `chore:`.
- A typical feature touches **entity + migration + DTO + service + controller** in `apps/api`, then **`app/api/*Api.ts` + schema + component** in `apps/front`, and sometimes `@mdm/shared` (rebuild it) or `@mdm/types`.
- For admin table features, look at an existing view (`app/(payload)/views/teams/`) and copy its pattern: columns, toolbar, faceted filter, persisted sorting hooks in `app/(payload)/hooks/`.
- Don't commit `.env` files, DB files or dumps (`*.dump`, `*.bak*`).
- Leave the committed junk files `apps/api/npm`, `apps/api/ts-node` and `apps/api/api@0.0.1` alone unless asked to clean up.
