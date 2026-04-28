require('dotenv').config();

const express = require('express');
const { createClient } = require('redis');
const swaggerUi = require('swagger-ui-express');
const store = require('./store');
const openApiDocument = require('./openapi');

const app = express();
const port = Number(process.env.PORT || 3000);
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6380';

const redisClient = createClient({ url: redisUrl });

redisClient.on('error', (error) => {
  console.error('Redis error:', error);
});

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function validateId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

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

function validateProductPayload(payload, partial = false) {
  if (!payload || Array.isArray(payload) || typeof payload !== 'object') {
    return 'Тело запроса должно быть JSON-объектом.';
  }

  const allowedFields = ['title', 'price', 'stock'];
  const fields = Object.keys(payload);

  if (fields.some((field) => !allowedFields.includes(field))) {
    return 'Запрос содержит неизвестные поля.';
  }

  if (!partial && allowedFields.some((field) => payload[field] === undefined)) {
    return 'title, price и stock обязательны.';
  }

  if (payload.title !== undefined && (typeof payload.title !== 'string' || !payload.title.trim())) {
    return 'title должен быть непустой строкой.';
  }

  if (payload.price !== undefined && (typeof payload.price !== 'number' || payload.price < 0)) {
    return 'price должен быть числом от 0.';
  }

  if (payload.stock !== undefined && (!Number.isInteger(payload.stock) || payload.stock < 0)) {
    return 'stock должен быть целым числом от 0.';
  }

  if (partial && fields.length === 0) {
    return 'Нужно передать хотя бы одно поле для обновления.';
  }

  return null;
}

async function getCachedOrLoad(cacheKey, ttlSeconds, loadData) {
  const cachedValue = await redisClient.get(cacheKey);

  if (cachedValue) {
    return {
      source: 'cache',
      data: JSON.parse(cachedValue),
    };
  }

  const data = await loadData();
  await redisClient.set(cacheKey, JSON.stringify(data), {
    EX: ttlSeconds,
  });

  return {
    source: 'server',
    data,
  };
}

async function clearCacheByPrefix(prefix) {
  const keys = [`${prefix}:list`];

  for await (const key of redisClient.scanIterator({
    MATCH: `${prefix}:*`,
    COUNT: 100,
  })) {
    keys.push(key);
  }

  await redisClient.del([...new Set(keys)]);
}

async function clearUserCache(id) {
  if (!id) {
    await clearCacheByPrefix('users');
    return;
  }

  const keys = ['users:list'];

  keys.push(`users:${id}`);

  await redisClient.del(keys);
}

async function clearProductCache(id) {
  if (!id) {
    await clearCacheByPrefix('products');
    return;
  }

  const keys = ['products:list'];

  keys.push(`products:${id}`);

  await redisClient.del(keys);
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/users', asyncHandler(async (req, res) => {
  const response = await getCachedOrLoad('users:list', 60, () => store.listUsers());

  res.json(response);
}));

app.get('/api/users/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const response = await getCachedOrLoad(`users:${req.params.id}`, 60, () => {
    const user = store.findUser(req.params.id);

    if (!user) {
      return null;
    }

    return user;
  });

  if (!response.data) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  return res.json(response);
}));

app.post('/api/users', asyncHandler(async (req, res) => {
  const validationError = validateUserPayload(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const user = store.createUser(req.body);
  await clearUserCache();

  return res.status(201).json(user);
}));

app.patch('/api/users/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const validationError = validateUserPayload(req.body, true);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const user = store.updateUser(req.params.id, req.body);

  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  await clearUserCache(req.params.id);

  return res.json(user);
}));

app.delete('/api/users/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id пользователя.' });
  }

  const user = store.deleteUser(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }

  await clearUserCache(req.params.id);

  return res.json({ message: 'Пользователь удален.', user });
}));

app.get('/api/products', asyncHandler(async (req, res) => {
  const response = await getCachedOrLoad('products:list', 600, () => store.listProducts());

  res.json(response);
}));

app.get('/api/products/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id товара.' });
  }

  const response = await getCachedOrLoad(`products:${req.params.id}`, 600, () => {
    const product = store.findProduct(req.params.id);

    if (!product) {
      return null;
    }

    return product;
  });

  if (!response.data) {
    return res.status(404).json({ error: 'Товар не найден.' });
  }

  return res.json(response);
}));

app.post('/api/products', asyncHandler(async (req, res) => {
  const validationError = validateProductPayload(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const product = store.createProduct(req.body);
  await clearProductCache();

  return res.status(201).json(product);
}));

app.patch('/api/products/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id товара.' });
  }

  const validationError = validateProductPayload(req.body, true);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const product = store.updateProduct(req.params.id, req.body);

  if (!product) {
    return res.status(404).json({ error: 'Товар не найден.' });
  }

  await clearProductCache(req.params.id);

  return res.json(product);
}));

app.delete('/api/products/:id', asyncHandler(async (req, res) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: 'Некорректный id товара.' });
  }

  const product = store.deleteProduct(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Товар не найден.' });
  }

  await clearProductCache(req.params.id);

  return res.json({ message: 'Товар удален.', product });
}));

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден.' });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
});

redisClient
  .connect()
  .then(() => {
    app.listen(port, () => {
      console.log(`Practice 21 API is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Cannot connect to Redis:', error);
    process.exit(1);
  });
