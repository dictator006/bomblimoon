# Routes

TanStack Start uses **file-based routing**. Every `.tsx` file in this directory
defines a route. Do **not** create `src/pages/`, `src/routes/_app/index.tsx`, or
`app/layout.tsx` — those are Next.js / Remix conventions. The only root layout
is `src/routes/__root.tsx`.

## Conventions

| File | URL |
| --- | --- |
| `index.tsx` | `/` |
| `about.tsx` | `/about` |
| `users/index.tsx` | `/users` |
| `users/$id.tsx` | `/users/:id` (dynamic — bare `$`, no curly braces) |
| `posts/{-$category}.tsx` | `/posts/:category?` (optional segment) |
| `files/$.tsx` | `/files/*` (splat — read via `_splat` param, never `*`) |
| `_layout.tsx` | layout route (renders children via `<Outlet />`) |
| `__root.tsx` | app shell — wraps every page; preserve `<Outlet />` |

`routeTree.gen.ts` is auto-generated. Don't edit it by hand.
Test Cloudflare deployment
## Cloudflare Workers Deployment

This project is configured for deployment on Cloudflare Workers.

### Build

```bash
bun run build
```

### Deploy

```bash
npx wrangler deploy
```

### Production Requirements

* Production branch: `main`
* Build command: `bun run build`
* Deploy command: `npx wrangler deploy`
* Root directory: `/`
* Supabase URL and Publishable Key must be configured as Cloudflare environment variables.
* Do not hardcode Supabase credentials or secrets in the source code.
* The application must work correctly on the production domain.
* The `/` route must load correctly in Cloudflare Workers.
* All TanStack Start file-based routes must remain compatible with Cloudflare Workers.
* `src/routes/routeTree.gen.ts` is automatically generated and must not be edited manually.

### Production Testing

Before deploying a new version, verify:

1. `bun run build` completes successfully.
2. Supabase connection works in production.
3. The homepage `/` loads correctly.
4. Admin panel loads correctly.
5. Dynamic data from Supabase is displayed correctly.
6. No runtime errors occur in Cloudflare Workers.
7. Environment variables are available in the production Worker.

### Supabase

The application uses Supabase for database and authentication.

Required environment variables:

```text
SUPABASE_URL
SUPABASE_PUBLISHABLE_KEY
```

Never commit private API keys, service-role keys, or other secrets to GitHub.
