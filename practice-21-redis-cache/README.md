# Практика №21: Redis-кэширование

Express API с двумя сущностями: `users` и `products`. GET-запросы кэшируются в Redis, а при изменении данных соответствующий кэш очищается.

## Запуск Redis

Вариант через Docker Compose из папки практики:

```bash
docker compose up -d
```

Redis будет доступен на порту `6380`, чтобы не конфликтовать с локальным Redis на стандартном порту `6379`.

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
REDIS_URL=redis://localhost:6380
```

## Кэшируемые маршруты

| Маршрут | Время кэша |
| --- | --- |
| `GET /api/users` | 1 минута |
| `GET /api/users/:id` | 1 минута |
| `GET /api/products` | 10 минут |
| `GET /api/products/:id` | 10 минут |

## Проверка кэша пользователей

Первый запрос вернет данные с сервера:

```bash
curl http://localhost:3000/api/users
```

Пример:

```json
{
  "source": "server",
  "data": []
}
```

Повторный запрос в течение 1 минуты вернет данные из Redis:

```bash
curl http://localhost:3000/api/users
```

Пример:

```json
{
  "source": "cache",
  "data": []
}
```

## Проверка кэша товаров

```bash
curl http://localhost:3000/api/products
curl http://localhost:3000/api/products
```

Первый ответ будет с `"source":"server"`, второй - с `"source":"cache"`.

## Проверка очистки кэша

Сначала выполните два GET-запроса:

```bash
curl http://localhost:3000/api/users
curl http://localhost:3000/api/users
```

Затем измените данные:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"first_name\":\"Oleg\",\"last_name\":\"Sidorov\",\"age\":31}"
```

Следующий GET снова будет с `"source":"server"`, потому что кэш пользователей очищен:

```bash
curl http://localhost:3000/api/users
```

Для товаров логика аналогична:

```bash
curl -X PATCH http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d "{\"price\":3200}"

curl http://localhost:3000/api/products
```

## Основные запросы

```bash
curl http://localhost:3000/api/users
curl http://localhost:3000/api/users/1
curl -X DELETE http://localhost:3000/api/users/1

curl http://localhost:3000/api/products
curl http://localhost:3000/api/products/1
curl -X DELETE http://localhost:3000/api/products/1
```
