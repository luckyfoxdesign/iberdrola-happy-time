#!/usr/bin/env bash
# Inspect explicitly known public project paths; never scan private files.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
docker compose --project-directory "$ROOT" --env-file /dev/null run --rm --no-deps -T astro-dev node --input-type=module > "$ROOT/.project-map.generated.tmp" <<'JS'
import { readFileSync, readdirSync } from 'node:fs';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
console.log('## Entrypoints\n');
for (const entry of readdirSync('src/pages', { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.astro')) console.log(`- \`src/pages/${entry.name}\`.`);
}
console.log('\n## Package Scripts\n');
for (const [name, command] of Object.entries(pkg.scripts)) console.log(`- \`${name}\`: \`${command}\`.`);
console.log('\n## Commands\n\n```bash\nbash scripts/verify.sh\ndocker compose --env-file /dev/null up --build astro-dev\ndocker compose --env-file .env.example -f compose.prod.yml build\n```');
console.log('\n## Config Files\n\n- `astro.config.mjs`: static output.\n- `tsconfig.json`: strict TypeScript.\n- `compose.yml`: `astro-dev`, localhost port 3000.\n- `compose.prod.yml`: `landing`, internal port 8080, external `traefik-public`.\n- `docker-files/Dockerfile.dev`: pinned Node image and dev/check tooling.\n- `docker-files/Dockerfile.prod`: static build plus pinned unprivileged nginx.\n- `docker-files/nginx.conf`: static serving, `/healthz`, asset caching.\n- `.env.example`: documented domain placeholder.\n- `scripts/verify.sh`: Compose, tariff tests, typecheck and build.\n- `scripts/update-project-map.sh`: updates this block.');
console.log('\n## Notable Directories\n\n- `src/layouts/`: document shell.\n- `src/components/`: price cards and weekly grid.\n- `src/data/`: tariff values and hour-to-period mapping.\n- `src/styles/`: CSS and semantic color variables.\n- `tests/`: weekday boundaries and weekend behavior.');
JS
python3 - "$ROOT" <<'PY'
from pathlib import Path
import sys
root = Path(sys.argv[1])
path = root / 'PROJECT_MAP.md'
temporary = root / '.project-map.generated.tmp'
start, end = '<!-- generated:start -->', '<!-- generated:end -->'
text = path.read_text()
if text.count(start) != 1 or text.count(end) != 1:
    raise SystemExit('Expected one generated map block')
before, rest = text.split(start, 1)
_, after = rest.split(end, 1)
path.write_text(before + start + '\n' + temporary.read_text().rstrip() + '\n' + end + after)
temporary.unlink()
PY
