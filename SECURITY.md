# Security policy

## Reporting

Report vulnerabilities privately through GitHub Security Advisories. Do not open public issue with exploit details, tokens, account data, or submission data.

Include affected version, reproduction steps, impact, and suggested mitigation when known. Remove personal data and secrets from evidence.

## Supported versions

Project is pre-alpha. Only latest commit receives security fixes until first tagged release.

## Operator responsibilities

Self-hosted operators should use HTTPS, a unique session secret of at least 32 bytes, restricted filesystem permissions, current dependencies, a trusted loopback reverse proxy, and encrypted off-host backups.

Keep passwords, payment card details, health information, government identifiers, and other highly sensitive data out of forms. [Data storage](docs/data-storage.md) documents hosted storage and backup limits.
