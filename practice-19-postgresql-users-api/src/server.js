require('dotenv').config();

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { initDatabase, pool } = require('./db');
const openApiDocument = require('./openapi');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

function validateUserPayload(payload, partial = false) {
  if (!payload || Array.isArray(payload) || typeof payload !== 'object') {
    return 'Тело запроса должно быть JSON-объектом.';
  }

  const allowedFields = ['first_name', 'last_name', 'age'];
  const fields = Object.keys(payload);

  if (fields.some((field) => !allowedFields.includes(field))) {
    return 'Запрос содержит неизвестные поля.';
  }

  if (!partial && allowedFields.some((field) => payload[field] === undefined)) {
    return 'first_name, last_name и age обязательны.';
  }

  if (payload.first_name !== undefined && (typeof payload.first_name !== 'string' || !payload.first_name.trim())) {
    return 'first_name должен быть непустой строкой.';
  }

  if (payload.last_name !== undefined && (typeof payload.last_name !== 'string' || !payload.last_name.trim())) {
    return 'last_name должен быть непустой строкой.';
  }

  if (payload.age !== undefined && (!Number.isInteger(payload.age) || payload.age < 0)) {
    return 'age должен быть целым числом от 0.';
  }

  if (partial && fields.length === 0) {
    return 'Нужно передать хотя бы одно поле для обновления.';
  }

  return null;
}

function validateId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/users', asyncHandler(async (req, res) => {
  const validationError = validateUserPayload(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const { first_name, last_name, age } = req.body;
  const result = await pool.query(
    `INSERT INTO users (first_name, last_name, age)
     VALUES ($1, $2, $3)
     RETURNING id, first_name, last_name, age, created_at, updated_at`,
    [first_name.trim(), last_name.trim(), age],
  );

  return res.status(201).json(result.rows[0]);
}));

app.get('/api/users', asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, first_name, last_name, age, created_at, updated_at FROM users ORDER BY id',
  );

  res.json(result.rows);
}));

app.get('/api/users/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!validateId(id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const result = await pool.query(
    'SELECT id, first_name, last_name, age, created_at, updated_at FROM users WHERE id = $1',
    [id],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json(result.rows[0]);
}));

app.patch('/api/users/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const validationError = validateUserPayload(req.body, true);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const fields = [];
  const values = [];
  const allowedFields = ['first_name', 'last_name', 'age'];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      values.push(typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field]);
      fields.push(`${field} = $${values.length}`);
    }
  });

  values.push(req.params.id);

  const result = await pool.query(
    `UPDATE users
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING id, first_name, last_name, age, created_at, updated_at`,
    values,
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json(result.rows[0]);
}));

app.delete('/api/users/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const result = await pool.query(
    'DELETE FROM users WHERE id = $1 RETURNING id, first_name, last_name, age, created_at, updated_at',
    [req.params.id],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json({ message: 'Пользователь удален.', user: result.rows[0] });
}));

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден.' });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
});

initDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Practice 19 API is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Cannot initialize PostgreSQL database:', error);
    process.exit(1);
  });
