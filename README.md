# Iberdrola Happy Time

Astro + TypeScript + CSS. Статическая страница по макету
`../docs/backlog/todo/start.html`, репозиторий
[luckyfoxdesign/iberdrola-happy-time](https://github.com/luckyfoxdesign/iberdrola-happy-time).

Расписание формируется при сборке. Над сеткой показаны текущий тариф,
время в Валенсии и отсчёт до двух следующих тарифных периодов.
Текущий тариф выделен в верхнем блоке; в heatmap показана вертикальная
линия «Сейчас» и подсвечен сегодняшний день.
Маркер и сегодняшняя строка обновляются каждую минуту в `Europe/Madrid`
и при возвращении во вкладку; часовой пояс устройства не меняет расписание. Данные и цены исходного макета сохранены
в `src/data/tariffs.ts`; это не обновляемый источник тарифов.

## Разработка

Нужны Docker Engine и Docker Compose. Node на хосте не требуется.

```bash
docker compose --env-file /dev/null up --build astro-dev
```

Открыть http://localhost:3000. Исходники подключены к контейнеру для live reload.
После изменения зависимостей пересобрать образ.

```bash
bash scripts/verify.sh
bash scripts/update-project-map.sh
```

Gate проверяет Compose, переходы тарифов, TypeScript и статическую сборку.
Product docs и процедуры задач хранятся в воркспейсе `../docs/`.

## Публикация через Traefik

Приложение разворачивается отдельным Compose-проектом рядом с `~/traefik-apps`.
Центральный Traefik должен уже работать с сетью `traefik-public`, resolver `le`
и middleware `default-chain@file`. DNS `iberdrola.luckyfox.design` должен указывать
на этот сервер. Конфигурация центрального edge-прокси не требует изменения.

Перед публикацией пройти workspace `../docs/runbook-prod.md`.
После отправки проверенного кода в GitHub, на сервере:

```bash
git clone https://github.com/luckyfoxdesign/iberdrola-happy-time.git ~/iberdrola-happy-time
cd ~/iberdrola-happy-time
export LANDING_DOMAIN=iberdrola.luckyfox.design
docker network inspect traefik-public --format '{{.Name}}'
docker compose --env-file /dev/null -f compose.prod.yml config --quiet
docker compose --env-file /dev/null -f compose.prod.yml up -d --build --wait
curl -fsS "https://${LANDING_DOMAIN}/healthz"
```

Домен по умолчанию — `iberdrola.luckyfox.design`; `LANDING_DOMAIN` позволяет
переопределить Host. Экспорт в примере также используется в `curl` проверках.
Секреты не нужны. `.env.example` содержит placeholder только для override;
production-команды используют `--env-file /dev/null`.
nginx работает без root, с read-only filesystem, на внутреннем порту 8080.
HTTPS, сертификаты и security headers обеспечивает центральный Traefik.

Обновление после обычного push:

```bash
cd ~/iberdrola-happy-time
export LANDING_DOMAIN=iberdrola.luckyfox.design
git pull --ff-only
docker compose --env-file /dev/null -f compose.prod.yml config --quiet
docker compose --env-file /dev/null -f compose.prod.yml up -d --build --wait
```

Проверить HTTPS, `/healthz`, HTTP → HTTPS и отсутствие опубликованных портов.
Полные проверки и rollback описаны в workspace production runbook.
