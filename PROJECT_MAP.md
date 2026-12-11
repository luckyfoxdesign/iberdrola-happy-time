# Iberdrola Happy Time — Landing Project Map

Independent repo at `landing/`. Workspace `../PROJECT_MAP.md` aggregates repos.
Read this map before scanning. Regenerate facts with `scripts/update-project-map.sh`.
Product architecture lives in workspace `../docs/product/architecture/`.

<!-- generated:start -->
## Entrypoints

- `src/pages/index.astro`.

## Package Scripts

- `dev`: `astro dev --host 0.0.0.0 --port 3000`.
- `check`: `astro check`.
- `test`: `node --test tests/*.test.ts`.
- `build`: `astro build`.
- `preview`: `astro preview --host 0.0.0.0 --port 3000`.

## Commands

```bash
bash scripts/verify.sh
docker compose --env-file /dev/null up --build astro-dev
docker compose --env-file .env.example -f compose.prod.yml build
```

## Config Files

- `astro.config.mjs`: static output.
- `tsconfig.json`: strict TypeScript.
- `compose.yml`: `astro-dev`, localhost port 3000.
- `compose.prod.yml`: `landing`, internal port 8080, external `traefik-public`.
- `docker-files/Dockerfile.dev`: pinned Node image and dev/check tooling.
- `docker-files/Dockerfile.prod`: static build plus pinned unprivileged nginx.
- `docker-files/nginx.conf`: static serving, `/healthz`, asset caching.
- `.env.example`: documented domain placeholder.
- `scripts/verify.sh`: Compose, tariff tests, typecheck and build.
- `scripts/update-project-map.sh`: updates this block.

## Notable Directories

- `src/layouts/`: document shell.
- `src/components/`: price cards and weekly grid.
- `src/data/`: tariff values and hour-to-period mapping.
- `src/styles/`: CSS and semantic color variables.
- `tests/`: weekday boundaries and weekend behavior.
<!-- generated:end -->

<!-- manual:start -->
- Production landing: 128 MiB memory and 64 processes; existing unprivileged read-only Nginx runtime retained.
- `scripts/smoke.sh`, called by `verify.sh`: production image health, page content and 404 check.
- `.github/workflows/verify.yml`: runs `scripts/verify.sh` on every push and PR.
## Architecture Notes

- Production domain: `iberdrola.luckyfox.design`; Compose defaults to it without `.env`.
- Astro + TypeScript + ordinary CSS, static build served by unprivileged nginx.
- Page originates from `../docs/backlog/todo/start.html`; source remains untouched.
- Traefik integration lives in this repo's production Compose, not the edge stack.
- The existing edge proxy owns HTTPS redirects, certificates and security headers.
- Current tariff values are supplied examples, not a live price feed.
- `src/data/current-time.ts` computes the current/next weekly tariff in `Europe/Madrid`.
- `PriceCards.astro` owns the browser clock: active tariff, upcoming countdowns and graph cursor.
- `TariffSchedule.astro` renders the static grid; the cursor tracks cell geometry on resize.
- Status and cursor update each minute and on tab return.
- Development bind-mounts source; rebuild the image after dependency changes.
<!-- manual:end -->
