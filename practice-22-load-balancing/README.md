# Практика №22: балансировка нагрузки

Тестовая система балансировки нагрузки: несколько backend-серверов на Node.js и Express работают на разных портах, а Nginx распределяет запросы между ними.

## Установка зависимостей

```bash
npm install
```

## Запуск backend-серверов

Самый простой вариант:

```bash
npm run dev
```

Эта команда запускает `backend-1`, `backend-2` и Nginx через Docker Compose. После запуска проверяйте `http://localhost:8080/`.

Откройте отдельные терминалы и запустите:

```bash
npm run start:backend1
```

```bash
npm run start:backend2
```

Опционально можно запустить резервный сервер:

```bash
npm run start:backend3
```

Порты:

- `backend-1` - `3001`
- `backend-2` - `3002`
- `backend-3` - `3003`, резервный backend в `nginx.conf`

## Запуск Nginx

В папке практики есть готовый файл `nginx.conf`.

Если Nginx установлен локально, пример запуска из папки практики:

```bash
nginx -c "%cd%/nginx.conf"
```

PowerShell:

```powershell
nginx -c "$PWD\nginx.conf"
```

Linux/macOS:

```bash
nginx -c "$(pwd)/nginx.conf"
```

Nginx слушает порт `8080`.

Если локальный Nginx не установлен, используйте Docker Compose:

```bash
docker compose up -d
```

В этом варианте используется файл `nginx.docker.conf`, а backend-серверы должны быть запущены на хосте через `npm run start:backend1` и `npm run start:backend2`.

## Проверка backend-серверов напрямую

```bash
curl http://localhost:3001/
curl http://localhost:3002/
```

Пример ответа:

```json
{
  "message": "Response from backend server",
  "server": "backend-1",
  "port": 3001
}
```

## Проверка балансировки

Выполните несколько запросов подряд через Nginx:

```bash
curl http://localhost:8080/
curl http://localhost:8080/
curl http://localhost:8080/
curl http://localhost:8080/
```

Поле `server` должно меняться между `backend-1` и `backend-2`.

## Проверка отказоустойчивости

1. Запустите `backend-1`, `backend-2` и Nginx.
2. Остановите один backend, например терминал с `backend-1`.
3. Повторите запросы:

```bash
curl http://localhost:8080/
curl http://localhost:8080/
```

Nginx продолжит отправлять запросы на доступный backend. В `nginx.conf` используются параметры `max_fails=2` и `fail_timeout=10s`.

Если запущен `backend-3`, он используется как резервный сервер.
