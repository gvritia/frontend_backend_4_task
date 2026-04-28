module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Practice 21 Redis Cache API',
    version: '1.0.0',
    description: 'Express API пользователей и товаров с Redis-кэшированием GET-запросов.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
    },
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Проверка состояния сервера',
        responses: {
          200: {
            description: 'Сервер работает',
          },
        },
      },
    },
    '/api/users': {
      get: {
        summary: 'Получить список пользователей с кэшем 1 минута',
        responses: {
          200: {
            description: 'Ответ с source=server или source=cache',
          },
        },
      },
      post: {
        summary: 'Создать пользователя и очистить кэш пользователей',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserInput' },
              example: {
                first_name: 'Oleg',
                last_name: 'Sidorov',
                age: 31,
              },
            },
          },
        },
        responses: {
          201: { description: 'Пользователь создан' },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        summary: 'Получить пользователя по id с кэшем 1 минута',
        parameters: [{ $ref: '#/components/parameters/NumericId' }],
        responses: {
          200: { description: 'Пользователь найден' },
          404: { description: 'Пользователь не найден' },
        },
      },
      patch: {
        summary: 'Обновить пользователя и очистить кэш пользователей',
        parameters: [{ $ref: '#/components/parameters/NumericId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserPatch' },
              example: { age: 32 },
            },
          },
        },
        responses: {
          200: { description: 'Пользователь обновлен' },
        },
      },
      delete: {
        summary: 'Удалить пользователя и очистить кэш пользователей',
        parameters: [{ $ref: '#/components/parameters/NumericId' }],
        responses: {
          200: { description: 'Пользователь удален' },
        },
      },
    },
    '/api/products': {
      get: {
        summary: 'Получить список товаров с кэшем 10 минут',
        responses: {
          200: {
            description: 'Ответ с source=server или source=cache',
          },
        },
      },
      post: {
        summary: 'Создать товар и очистить кэш товаров',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductInput' },
              example: {
                title: 'Monitor',
                price: 18000,
                stock: 5,
              },
            },
          },
        },
        responses: {
          201: { description: 'Товар создан' },
        },
      },
    },
    '/api/products/{id}': {
      get: {
        summary: 'Получить товар по id с кэшем 10 минут',
        parameters: [{ $ref: '#/components/parameters/NumericId' }],
        responses: {
          200: { description: 'Товар найден' },
          404: { description: 'Товар не найден' },
        },
      },
      patch: {
        summary: 'Обновить товар и очистить кэш товаров',
        parameters: [{ $ref: '#/components/parameters/NumericId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductPatch' },
              example: { price: 17000 },
            },
          },
        },
        responses: {
          200: { description: 'Товар обновлен' },
        },
      },
      delete: {
        summary: 'Удалить товар и очистить кэш товаров',
        parameters: [{ $ref: '#/components/parameters/NumericId' }],
        responses: {
          200: { description: 'Товар удален' },
        },
      },
    },
  },
  components: {
    parameters: {
      NumericId: {
        name: 'id',
        in: 'path',
        required: true,
        schema: {
          type: 'integer',
          example: 1,
        },
      },
    },
    schemas: {
      UserInput: {
        type: 'object',
        required: ['first_name', 'last_name', 'age'],
        properties: {
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          age: { type: 'integer', minimum: 0 },
        },
      },
      UserPatch: {
        type: 'object',
        properties: {
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          age: { type: 'integer', minimum: 0 },
        },
      },
      ProductInput: {
        type: 'object',
        required: ['title', 'price', 'stock'],
        properties: {
          title: { type: 'string' },
          price: { type: 'number', minimum: 0 },
          stock: { type: 'integer', minimum: 0 },
        },
      },
      ProductPatch: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          price: { type: 'number', minimum: 0 },
          stock: { type: 'integer', minimum: 0 },
        },
      },
    },
  },
};
