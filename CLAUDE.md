# Iberdrola Happy Time — landing

Independent repo: https://github.com/luckyfoxdesign/iberdrola-happy-time.
Part of `iberdrola-happy-time-workspace`; shared instructions and product docs
live in `../AGENTS.md`, `../CLAUDE.md`, and `../docs/`.
Read local `PROJECT_MAP.md` before scanning.

## Stack

Astro static output, TypeScript, ordinary CSS. Source prototype:
`../docs/backlog/todo/start.html`. The weekly grid is generated at build time;
a small browser script marks the current Valencia hour and tariff.
The clock uses `Europe/Madrid` and refreshes each minute and on return to the tab.

## Docker

Runtime and dependency work run in Docker. Git and shell helpers run on the host.

```bash
docker compose --env-file /dev/null up --build astro-dev
bash scripts/verify.sh
```

Development: http://localhost:3000. Source files are bind-mounted individually;
dependencies are in the image, so rebuild after changing the lockfile.

## Production

`compose.prod.yml` builds static files and serves them using unprivileged nginx
on port 8080. The external `traefik-public` network connects this app to
`dev/traefik-apps`; labels configure HTTPS and existing security middlewares.
Production publishes no host ports. Default domain: `iberdrola.luckyfox.design`;
`LANDING_DOMAIN` optionally overrides the router host.
Deployment and rollback: `../docs/runbook-prod.md` and `README.md`.

Do not read secret-like paths. `.env.example` contains placeholders only.
Use `--env-file /dev/null` for local commands and `config --quiet` for checks.
