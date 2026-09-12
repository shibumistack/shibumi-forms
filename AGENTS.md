# Project invariants

- Magic-link GET never consumes token.
- Store only hashes of magic-link and session tokens.
- Every admin data query includes authenticated `user_id` ownership.
- Never fetch user-supplied page URLs server-side.
- Never log email, submission payload, token, cookie, or secret.
- Render submission values as inert text.
- Redirect only to stored same-origin success URL.
- Preserve SQLite volume across deploy and rollback.
- Keep deletion copy aligned with backup retention.

Run `bun run typecheck && bun test && bun audit` after changes.

## Upstream releases (shibumistack.dev)

shibumistack.dev is the canonical source for shared artifacts; when it publishes a new one, this repo owes a follow-up. The full flow lives in `create-shibumi/PUBLISHING.md` → "Ship client releases".

| Published on shibumistack.dev | Follow-up here |
|---|---|
| Ship client (`/ship/latest.ts` → new `vN.ts`) | Bump `scripts/ship.lock.json` to the new URL + sha256, `bun run sync:ship`, review, commit. `test/ship-sync.test.ts` fails CI on drift. |
| `public/shibumi.css` (design tokens) | Re-run `scripts/sync-shibumi-css.sh`, review, commit. Never hand-edit the vendored copy. |
| create-shibumi CLI / shibumi-server releases | No action here; the site repo bumps its `createShibumiVersion` / `shibumiServerVersion` fields. |

## Gotchas

- GitHub transfer redirects hide stale remotes, but `bun ship` compares origin URL text. Keep `origin` at `git@github.com:shibumistack/shibumi-forms.git`.
- Request history middleware must run before global `bodyLimit` in `src/app.ts`; moving it later drops oversized `413` requests from dashboard.
- `Referrer-Policy: no-referrer` makes Chrome send `Origin: null` on same-origin form POSTs; breaks `sameOrigin()` CSRF check. Keep `same-origin` in security.ts.
- Alpha server `~/.local/bin/ensure-forms-caddy` (systemd user timer `forms-caddy-route`) hardcodes Caddy vhost headers for forms.shibumistack.dev; proxy overrides app headers. Edit script + `FORCE=1 ~/.local/bin/ensure-forms-caddy` to reload. Referrer-Policy removed; X-Frame-Options/nosniff/HSTS still hardcoded there.
- CSS mask icons need BOTH `public/assets/icons/<name>.svg` AND `.icon-<name> { mask-image: url(...) }` in styles.css; missing rule renders a solid box (happened twice: copy, send).
- Compose interpolation (`${SHIBUMI_PORT:-9001}`) reads `.env` only. Container app env comes from `.env.production`, falling back to `.env` (ship deploys keep secrets in `.env` on the server).
- `scripts/ship.ts` is vendored and self-updating; excluded from tsconfig (fails strict). Commit its self-update bump after `bun ship`.
- New migrations: tests use column-named INSERTs and derive migration count from the `migrations/` dir; keep both patterns.
- `view-transition-name` on `.site-header` kills its `::before` backdrop-filter (paint isolation, nav blur dead). Names go on `.mark` / `nav` children only.
- App reads `docs/*.md` at boot (src/docs.ts). New top-level dirs the app reads must be COPYed in Dockerfile; missing `docs/` failed deploy health check (auto-rollback restored previous release).
- Docs copy lives in two places: `docs/*.md` (rendered at boot, served raw) and `public/about.md` + `public/llms.txt`. Copy changes need both sides.
- SQLite CHECK constraints can't be altered; migration 004 pattern = rebuild table + `INSERT SELECT *` (column order must match 001 + 002 ALTERs).
- `public/assets/shibumi.css` is vendored from `../shibumistack.dev/public/shibumi.css`. Never hand-edit it; change upstream, then run `scripts/sync-shibumi-css.sh`. Forms-specific rules live in `styles.css`, loaded after it. Typescale is 12/14/16/18/21/25 in rem, never below 12px, never off-scale values; body sans, headings serif, mono leads with `ui-monospace`.
- Single `theme-color` meta (no media queries); `theme.js` `applyTheme()` rewrites its content on toggle. Adding a second meta breaks that.
- Shared shibumi.css must not use bare element selectors (`header`, `footer`): this app nests `<header>` inside cards/sections. Bare `header` once pinned them all as fixed blurred bars that also blocked clicks. Scope upstream to `.shell > header` or a class.

