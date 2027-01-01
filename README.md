# DinoAuth frontend

The independent React frontend for DinoAuth.

## Requirements

- Bun 1.4+

## Local development

```sh
bun install
bun run dev
```

Vite serves the frontend on `http://localhost:3000`. Authentication and
account-session requests use same-origin proxy paths so the browser can send
the session cookie. Vite targets the hosted API by default; set
`DINOAUTH_API_TARGET=http://localhost:4000` to use a local backend. When using
the local backend, set its `FRONTEND_URL` to `http://localhost:3000`. Vercel
proxies the same API paths in production, with private API responses marked
`no-store`. GET requests to `/sign-in` and `/sign-up` remain SPA pages.
Sign-in redirects are returned as navigation targets in development so OAuth
resume flows are not consumed by `fetch`.

## Checks

```sh
bun run typecheck
bun run test
bun run build
```

Frontend tests live in the ignored `tests/` directory and run locally with
`bun run test`; they are not included in deployments. Vercel rewrites the
sign-in and sign-up page routes to the SPA entry point.

The stageshow React kit used for the landing-page sign-in preview is included
in `src/features/landing/kit/`; its MIT license is kept alongside the source.
