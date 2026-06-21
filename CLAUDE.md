# CLAUDE.md — user-service

> This is a **child** repo, consumed as a git submodule by the `AISLCTesting`
> workspace. Read the workspace-root `CLAUDE.md` for cross-service rules. This
> file covers only what is specific to user-service.

## Responsibility
Owns **user** data. It is the **source of truth for user existence** — no other
service may own or directly read user data.

## API (source of truth)
`shared-contracts/api-specs/user-service.openapi.yaml` in the workspace.

| Method | Path          | Purpose                                            |
|--------|---------------|----------------------------------------------------|
| GET    | `/health`     | Liveness probe                                     |
| GET    | `/users`      | List users                                         |
| POST   | `/users`      | Create a user                                      |
| GET    | `/users/{id}` | Fetch one user — **order-service calls this** to validate |

## Run it
```bash
npm start          # node src/index.js  -> http://localhost:8081
```

## Rules specific to this service
- Changing the shape of the `User` object is a **breaking change** for
  order-service. Update the OpenAPI spec in `shared-contracts/` first, then
  coordinate the consumer.
- Keep this service ignorant of orders — it must not know order-service exists.

## Tech
Node 18+, built-in `http` only, no dependencies. State is in-memory (demo).
Port `8081`.
