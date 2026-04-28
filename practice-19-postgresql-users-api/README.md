# Практика №19: PostgreSQL API пользователей

REST API на Node.js и Express для управления пользователями. Данные хранятся в PostgreSQL, таблица `users` создается автоматически при запуске приложения.

## Запуск PostgreSQL

Вариант через Docker Compose из папки практики:

```bash
docker compose up -d
```

PostgreSQL будет доступен на порту `55432`, чтобы не конфликтовать с локальными PostgreSQL на стандартных портах `5432` и `5433`.

## Запуск сервера

```bash
cp .env.example .env
npm install
npm run dev
```

По умолчанию сервер доступен по адресу `http://localhost:3000`.

Swagger UI доступен по адресу:

```text
http://localhost:3000/api-docs
```

Корневой адрес `http://localhost:3000/` перенаправляет на Swagger UI.

## Переменные окружения

```env
PORT=3000
DATABASE_URL=postgres://postgres:postgres@localhost:55432/practice19_users
```

## Проверка API

Создать пользователя:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Ivan\",\"last_name\":\"Petrov\",\"age\":25}"
```

Получить список пользователей:

```bash
curl http://localhost:3000/api/users
```

Получить пользователя по id:

```bash
curl http://localhost:3000/api/users/1
```

Обновить пользователя:

```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d "{\"age\":26}"
```

Удалить пользователя:

```bash
curl -X DELETE http://localhost:3000/api/users/1
```

## Обработка ошибок

- `400` - некорректные входные данные.
- `404` - пользователь или маршрут не найден.
- `500` - внутренняя ошибка сервера.
