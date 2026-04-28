require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const User = require('./user.model');
const openApiDocument = require('./openapi');

const app = express();
const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27018/practice20_users';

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

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function isValidMongoId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/users', asyncHandler(async (req, res) => {
  const validationError = validateUserPayload(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const user = await User.create(req.body);

  return res.status(201).json(user);
}));

app.get('/api/users', asyncHandler(async (req, res) => {
  const users = await User.find().sort({ created_at: 1 });

  res.json(users);
}));

app.get('/api/users/:id', asyncHandler(async (req, res) => {
  if (!isValidMongoId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json(user);
}));

app.patch('/api/users/:id', asyncHandler(async (req, res) => {
  if (!isValidMongoId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const validationError = validateUserPayload(req.body, true);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json(user);
}));

app.delete('/api/users/:id', asyncHandler(async (req, res) => {
  if (!isValidMongoId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json({ message: 'Пользователь удален.', user });
}));

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден.' });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }

  return res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
});

mongoose
  .connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log(`Practice 20 API is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Cannot connect to MongoDB:', error);
    process.exit(1);
  });
