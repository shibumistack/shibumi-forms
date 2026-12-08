# Shibumi Forms docs

Point a plain HTML form at one URL and every submission lands in a private dashboard. These docs cover both the hosted service and self-hosting.

## How-to guides

- [Connect your form](/docs/connect-form): register a page, copy the endpoint, and add the HTML snippet.
- [JSON API](/docs/json-api): submit from JavaScript with `fetch` and exact-origin CORS.
- [Self-hosting](/docs/self-hosting): run the container behind a TLS reverse proxy and configure environment variables.
- [Backup and restore](/docs/backup-restore): back up and restore the SQLite database on a self-hosted instance.

## Reference

- [Limits](/docs/limits): hosted quotas, per-request bounds, and rate-limit behavior.

## Explanation and policies

- [Data storage](/docs/data-storage): where hosted submissions live, who can access them, and how deletion works.
- [Security and data handling](/docs/security): authentication, query isolation, logging, and deletion.
- [Terms of service](/terms) and [Privacy policy](/privacy): terms for the free hosted service.

Source and issues: [github.com/shibumistack/shibumi-forms](https://github.com/shibumistack/shibumi-forms).
