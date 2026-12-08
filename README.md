# DinoAuth frontend

The independent React frontend for DinoAuth.

## Requirements

- Bun 1.4+

## Local development

```sh
bun install
bun run dev
```

Vite serves the frontend on `http://localhost:5173`. Configure the backend's
`FRONTEND_URL` to that origin when running the identity provider locally.
During development, Vite forwards authentication POSTs and OAuth/discovery
requests to the backend on `http://localhost:4000`; GET requests to the
`/sign-in` and `/sign-up` page paths remain on the frontend. A redirect from
the sign-in POST is returned to the browser as a navigation target so OAuth
resume flows do not get consumed by `fetch`.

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
