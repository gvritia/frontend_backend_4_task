# Практика №23: Docker Compose и балансировка нагрузки

Продолжение практики №22. Весь стек запускается через Docker Compose: Nginx работает как отдельный контейнер и балансирует запросы между несколькими backend-контейнерами.

## Состав

- `nginx` - внешний вход в приложение, открыт наружу на порту `80`.
- `backend1` - backend-сервис с `SERVER_NAME=backend-1`.
- `backend2` - backend-сервис с `SERVER_NAME=backend-2`.
- `backend3` - резервный backend-сервис с `SERVER_NAME=backend-3`.
- `app-network` - общая Docker-сеть для всех контейнеров.

Наружу открыт только Nginx. Backend-сервисы доступны Nginx по именам `backend1`, `backend2`, `backend3` внутри Docker-сети.

## Сборка и запуск

```bash
docker compose up --build
```

Можно также запустить через npm:

```bash
npm run dev
```

Если порт `80` занят, создайте `.env` рядом с `docker-compose.yml`:

```env
NGINX_PORT=8080
```

После этого запросы нужно отправлять на `http://localhost:8080/`.

## Проверка балансировки

Выполните несколько запросов подряд:

```bash
curl http://localhost/
curl http://localhost/
curl http://localhost/
curl http://localhost/
```

Пример ответа:

```json
{
  "message": "Response from backend server",
  "server": "backend-1",
  "port": 3000
}
```

При повторных запросах поле `server` должно меняться между `backend-1` и `backend-2`.

## Проверка отказоустойчивости

Остановите один backend-контейнер:

```bash
docker compose stop backend1
```

Снова выполните запросы:

```bash
curl http://localhost/
curl http://localhost/
```

Приложение продолжит работать через оставшиеся backend-сервисы. В `nginx.conf` используются `max_fails=2` и `fail_timeout=10s`, а `backend3` настроен как резервный сервер.

Вернуть контейнер:

```bash
docker compose start backend1
```

## Логи

Посмотреть все логи:

```bash
docker compose logs -f
```

Логи конкретного сервиса:

```bash
docker compose logs -f nginx
docker compose logs -f backend1
```

## Остановка всего стека

```bash
docker compose down
```
