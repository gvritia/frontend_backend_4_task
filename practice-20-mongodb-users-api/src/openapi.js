module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Practice 20 MongoDB Users API',
    version: '1.0.0',
    description: 'REST API пользователей на Express и MongoDB.',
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
        summary: 'Получить список пользователей',
        responses: {
          200: {
            description: 'Список пользователей',
          },
        },
      },
      post: {
        summary: 'Создать пользователя',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UserInput',
              },
              example: {
                first_name: 'Anna',
                last_name: 'Ivanova',
                age: 22,
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Пользователь создан',
          },
          400: {
            description: 'Некорректные данные',
          },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        summary: 'Получить пользователя по id',
        parameters: [{ $ref: '#/components/parameters/UserId' }],
        responses: {
          200: {
            description: 'Пользователь найден',
          },
          400: {
            description: 'Некорректный id',
          },
          404: {
            description: 'Пользователь не найден',
          },
        },
      },
      patch: {
        summary: 'Обновить пользователя',
        parameters: [{ $ref: '#/components/parameters/UserId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UserPatch',
              },
              example: {
                age: 23,
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Пользователь обновлен',
          },
          404: {
            description: 'Пользователь не найден',
          },
        },
      },
      delete: {
        summary: 'Удалить пользователя',
        parameters: [{ $ref: '#/components/parameters/UserId' }],
        responses: {
          200: {
            description: 'Пользователь удален',
          },
          404: {
            description: 'Пользователь не найден',
          },
        },
      },
    },
  },
  components: {
    parameters: {
      UserId: {
        name: 'id',
        in: 'path',
        required: true,
        schema: {
          type: 'string',
          example: '665111111111111111111111',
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
    },
  },
};
