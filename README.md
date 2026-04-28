# Учебный проект: практики 19-23

В репозитории реализованы практические задания по дисциплине «Фронтенд и бэкенд разработка». Каждая практика находится в отдельной папке и запускается независимо.

## Состав репозитория

| Практика | Папка | Назначение |
| --- | --- | --- |
| №19 | `practice-19-postgresql-users-api` | REST API пользователей на Express с хранением данных в PostgreSQL |
| №20 | `practice-20-mongodb-users-api` | REST API пользователей на Express с хранением данных в MongoDB через Mongoose |
| №21 | `practice-21-redis-cache` | Express API пользователей и товаров с кэшированием GET-запросов в Redis |
| №22 | `practice-22-load-balancing` | Несколько backend-серверов и Nginx как балансировщик нагрузки |
| №23 | `practice-23-docker-compose-balancing` | Балансировка нагрузки через Docker Compose: Nginx + несколько backend-контейнеров |

## Технологии

- Node.js
- Express
- PostgreSQL и пакет `pg`
- MongoDB и Mongoose
- Redis и пакет `redis`
- Nginx
- Docker и Docker Compose

## Быстрый запуск

Перед запуском практик с Node.js установите зависимости внутри нужной папки:

```bash
npm install
```

### Практика №19: PostgreSQL API

```bash
cd practice-19-postgresql-users-api
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

Проверьте API:

```bash
curl http://localhost:3000/api/users
```

Swagger UI: `http://localhost:3000/api-docs`. Корневой адрес `http://localhost:3000/` перенаправляет туда же.

Подробнее: `practice-19-postgresql-users-api/README.md`.

### Практика №20: MongoDB API

```bash
cd practice-20-mongodb-users-api
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

Проверьте API:

```bash
curl http://localhost:3000/api/users
```

Swagger UI: `http://localhost:3000/api-docs`. Корневой адрес `http://localhost:3000/` перенаправляет туда же.

Подробнее: `practice-20-mongodb-users-api/README.md`.

### Практика №21: Redis-кэширование

```bash
cd practice-21-redis-cache
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

Проверьте кэш:

```bash
curl http://localhost:3000/api/users
curl http://localhost:3000/api/users
```

Первый ответ будет с `"source":"server"`, повторный - с `"source":"cache"`.

Swagger UI: `http://localhost:3000/api-docs`. Корневой адрес `http://localhost:3000/` перенаправляет туда же.

Подробнее: `practice-21-redis-cache/README.md`.

### Практика №22: балансировка нагрузки

Запустите backend-серверы в разных терминалах:

```bash
cd practice-22-load-balancing
npm install
npm run dev
```

Или вручную:

```bash
npm run start:backend1
npm run start:backend2
```

Запустите Nginx с конфигом `practice-22-load-balancing/nginx.conf`, затем выполните несколько запросов:

```bash
curl http://localhost:8080/
curl http://localhost:8080/
curl http://localhost:8080/
```

Если локальный Nginx не установлен, в папке практики можно запустить контейнер Nginx:

```bash
docker compose up -d
```

Ответы должны приходить от разных backend-серверов.

Подробнее: `practice-22-load-balancing/README.md`.

### Практика №23: Docker Compose и балансировка

```bash
cd practice-23-docker-compose-balancing
docker compose up --build
```

Или:

```bash
npm run dev
```

Проверьте балансировку:

```bash
curl http://localhost/
curl http://localhost/
curl http://localhost/
```

Подробнее: `practice-23-docker-compose-balancing/README.md`.

## Проверка работоспособности

- Все API возвращают JSON.
- Для практик №19 и №20 CRUD проверяется через маршруты `/api/users`.
- Для практики №21 кэш проверяется по полю `source` в ответе.
- Для практик №22 и №23 балансировка проверяется повторными запросами к Nginx: поле `server` должно меняться.
- Отказоустойчивость проверяется остановкой одного backend-сервера или контейнера и повторными запросами через Nginx.
