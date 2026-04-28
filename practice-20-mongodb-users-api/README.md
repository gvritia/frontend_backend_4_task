# Практика №20: MongoDB API пользователей

REST API на Node.js и Express для управления пользователями. Данные хранятся в MongoDB, для работы с базой используется Mongoose.

## Запуск MongoDB

Вариант через Docker Compose из папки практики:

```bash
docker compose up -d
```

MongoDB будет доступна на порту `27018`, чтобы не конфликтовать с локальной MongoDB на стандартном порту `27017`.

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
MONGODB_URI=mongodb://localhost:27018/practice20_users
```

## Проверка API

Создать пользователя:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Anna\",\"last_name\":\"Ivanova\",\"age\":22}"
```

Получить список пользователей:

```bash
curl http://localhost:3000/api/users
```

Получить пользователя по id:

```bash
curl http://localhost:3000/api/users/665111111111111111111111
```

Обновить пользователя:

```bash
curl -X PATCH http://localhost:3000/api/users/665111111111111111111111 \
  -H "Content-Type: application/json" \
  -d "{\"age\":23}"
```

Удалить пользователя:

```bash
curl -X DELETE http://localhost:3000/api/users/665111111111111111111111
```

## Обработка ошибок

- `400` - некорректные входные данные или неверный формат id.
- `404` - пользователь или маршрут не найден.
- `500` - внутренняя ошибка сервера.
