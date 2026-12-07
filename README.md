# Shibumi Forms

Open-source form collection for static sites: one container, one SQLite database, passwordless email-link administration. Requires Bun 1.4+ and a TLS reverse proxy (such as Caddy) in production.

> Pre-alpha. Core self-hosted flow is implemented: magic-link sign-in, form ingestion, submission dashboard, CSV export, deletion, backup, and restore.

User docs (integration, JSON API, limits, self-hosting): <https://forms.shibumistack.dev/docs> (sources in `docs/`).

## Run locally

```sh
bun install
cp .env.example .env
bun run migrate
bun run dev
```

Generate a production session secret:

```sh
openssl rand -base64 48
```

Run checks:

```sh
bun run typecheck
bun test
bun audit
```

## Email and form ingestion

- **`EMAIL_PROVIDER=discard`** runs the UI locally and discards sign-in mail without logging recipients or tokens.
- **`EMAIL_PROVIDER=resend`** sends plain-text and HTML login links with per-record idempotency keys (disable click and open tracking on your transactional domain):

```dotenv
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_...
EMAIL_FROM=Shibumi Forms <forms@your-verified-domain.example>
```

Public forms accept URL-encoded or multipart text fields and approved-origin JSON. The dashboard displays submissions, payload-free request history, the endpoint URL, and an HTML snippet after sign-in.

## Operations and health

```sh
bun run backup -- ./backups
# Stop the application before restoring
bun run restore -- ./backups/<backup.sqlite>
bun run admin:stats
```

Backups use SQLite `VACUUM INTO` with mode `0600` and configured retention. Copy backups off-host to encrypted storage to protect against volume loss.

Health endpoints:

- `GET /healthz`: process liveness
- `GET /readyz`: SQLite readiness

## Run in a container

Set every required value in `.env.production` (including HTTPS public and policy URLs), then start:

```sh
docker compose up --build -d
```

The service binds to `127.0.0.1:9001` by default behind a TLS reverse proxy. SQLite persists in the `forms-data` volume. See [Data storage](docs/data-storage.md) for hosted storage location and retention.

## Configuration and styling

- See `.env.example` for all variables. Startup rejects missing fields, weak session secrets, missing Resend credentials, partial Turnstile config, invalid URLs, and non-HTTPS production URLs.
- Never commit `.env`, `.env.production`, SQLite files, backups, API keys, or account data.
- `public/assets/shibumi.css` is vendored from `shibumistack.dev` via `scripts/sync-shibumi-css.sh`; put project-specific rules in `public/assets/styles.css`.

## License

MIT
