import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Products CRUD API',
      version: '1.0.0',
      description:
        '## Products Management API\n\n' +
        'A RESTful API built with **ExpressJS + TypeScript + Sequelize + PostgreSQL**.\n\n' +
        '### How to test:\n' +
        '1. Select an endpoint below\n' +
        '2. Click **"Try it out"** → fill in the parameters → click **"Execute"**\n' +
        '3. View the result in the **Responses** section\n\n' +
        '> 💡 Start with `GET /api/products` to see the list of sample products.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: '🖥️ Local / Docker Compose',
      },
    ],
    tags: [
      { name: 'Health', description: '✅ Server health check' },
      { name: 'Products', description: '📦 CRUD – Create, List, Get, Update, Delete' },
    ],
    paths: {
      // ─── HEALTH ──────────────────────────────────────────────────────
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Server health check',
          description: 'Returns server status and current timestamp.',
          responses: {
            200: {
              description: 'Server is running',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      timestamp: {
                        type: 'string',
                        format: 'date-time',
                        example: '2024-01-01T00:00:00.000Z',
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ─── LIST / CREATE ───────────────────────────────────────────────
      '/api/products': {
        get: {
          tags: ['Products'],
          summary: 'List products with filters',
          description:
            'Returns a paginated list of products. Supports filtering by name, category, and price range.',
          parameters: [
            {
              in: 'query',
              name: 'name',
              schema: { type: 'string' },
              description: 'Filter by name (case-insensitive partial match)',
              example: 'mac',
            },
            {
              in: 'query',
              name: 'category',
              schema: { type: 'string' },
              description: 'Filter by category (case-insensitive partial match)',
              example: 'Electronics',
            },
            {
              in: 'query',
              name: 'minPrice',
              schema: { type: 'number' },
              description: 'Minimum price filter',
              example: 100,
            },
            {
              in: 'query',
              name: 'maxPrice',
              schema: { type: 'number' },
              description: 'Maximum price filter',
              example: 2000,
            },
            {
              in: 'query',
              name: 'page',
              schema: { type: 'integer', default: 1 },
              description: 'Page number (starts at 1)',
            },
            {
              in: 'query',
              name: 'limit',
              schema: { type: 'integer', default: 10, maximum: 100 },
              description: 'Number of items per page (max 100)',
            },
          ],
          responses: {
            200: {
              description: 'Paginated list of products',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/PaginatedProducts' },
                  example: {
                    success: true,
                    data: [
                      {
                        id: 1,
                        name: 'MacBook Pro 14"',
                        description: 'Apple MacBook Pro with M3 chip',
                        price: '1999.99',
                        category: 'Electronics',
                        stock: 50,
                        createdAt: '2024-01-01T00:00:00.000Z',
                        updatedAt: '2024-01-01T00:00:00.000Z',
                      },
                    ],
                    pagination: { total: 8, page: 1, limit: 10, totalPages: 1 },
                  },
                },
              },
            },
            400: {
              description: 'Validation error',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
          },
        },

        post: {
          tags: ['Products'],
          summary: 'Create a new product',
          description: 'Creates a new product with the provided data.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateProductBody' },
                examples: {
                  electronics: {
                    summary: '📱 Electronics example',
                    value: {
                      name: 'iPhone 15 Pro',
                      description: 'Latest iPhone with A17 Pro chip',
                      price: 999.99,
                      category: 'Electronics',
                      stock: 100,
                    },
                  },
                  accessory: {
                    summary: '🖱️ Accessory example (minimal)',
                    value: {
                      name: 'USB-C Cable 2m',
                      price: 19.99,
                      category: 'Accessories',
                    },
                  },
                  furniture: {
                    summary: '🪑 Furniture example',
                    value: {
                      name: 'Gaming Chair Pro',
                      description: 'Ergonomic gaming chair with lumbar support',
                      price: 459.99,
                      category: 'Furniture',
                      stock: 25,
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Product created successfully',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/SuccessResponse' } },
              },
            },
            400: {
              description: 'Validation error',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
          },
        },
      },

      // ─── GET / UPDATE / DELETE by ID ─────────────────────────────────
      '/api/products/{id}': {
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'integer' },
            description: 'Product ID',
            example: 1,
          },
        ],

        get: {
          tags: ['Products'],
          summary: 'Get product by ID',
          description: 'Returns the details of a specific product.',
          responses: {
            200: {
              description: 'Product detail',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/SuccessResponse' },
                  example: {
                    success: true,
                    data: {
                      id: 1,
                      name: 'MacBook Pro 14"',
                      description: 'Apple MacBook Pro with M3 chip, 16GB RAM, 512GB SSD',
                      price: '1999.99',
                      category: 'Electronics',
                      stock: 50,
                      createdAt: '2024-01-01T00:00:00.000Z',
                      updatedAt: '2024-01-01T00:00:00.000Z',
                    },
                  },
                },
              },
            },
            404: {
              description: 'Product not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                  example: { success: false, message: 'Product with id 999 not found' },
                },
              },
            },
          },
        },

        put: {
          tags: ['Products'],
          summary: 'Update product by ID',
          description: 'Updates one or more fields of a product. At least one field must be provided.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateProductBody' },
                examples: {
                  updatePrice: {
                    summary: '💰 Update price and stock only',
                    value: { price: 1799.99, stock: 75 },
                  },
                  updateAll: {
                    summary: '✏️ Update all fields',
                    value: {
                      name: 'MacBook Pro 16"',
                      description: 'Updated model with M4 chip',
                      price: 2499.99,
                      category: 'Electronics',
                      stock: 30,
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Product updated successfully',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/SuccessResponse' } },
              },
            },
            400: {
              description: 'Validation error',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
            404: {
              description: 'Product not found',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
          },
        },

        delete: {
          tags: ['Products'],
          summary: 'Delete product by ID',
          description: 'Permanently removes a product from the database.',
          responses: {
            200: {
              description: 'Product deleted successfully',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/DeleteResponse' },
                  example: { success: true, message: 'Product deleted successfully' },
                },
              },
            },
            404: {
              description: 'Product not found',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
          },
        },
      },
    },

    // ─── SCHEMAS ──────────────────────────────────────────────────────────
    components: {
      schemas: {
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1, description: 'Auto-generated ID' },
            name: { type: 'string', example: 'MacBook Pro 14"', description: 'Product name' },
            description: {
              type: 'string',
              nullable: true,
              example: 'Apple MacBook Pro with M3 chip',
              description: 'Optional product description',
            },
            price: {
              type: 'number',
              format: 'float',
              example: 1999.99,
              description: 'Price in USD',
            },
            category: { type: 'string', example: 'Electronics', description: 'Product category' },
            stock: { type: 'integer', example: 50, description: 'Available stock quantity' },
            createdAt: { type: 'string', format: 'date-time', example: '2024-01-01T00:00:00.000Z' },
            updatedAt: { type: 'string', format: 'date-time', example: '2024-01-01T00:00:00.000Z' },
          },
        },
        CreateProductBody: {
          type: 'object',
          required: ['name', 'price', 'category'],
          properties: {
            name: {
              type: 'string',
              example: 'iPhone 15 Pro',
              maxLength: 255,
              description: 'Required. Max 255 characters.',
            },
            description: {
              type: 'string',
              example: 'Latest iPhone with A17 Pro chip',
              nullable: true,
              description: 'Optional. Max 1000 characters.',
            },
            price: {
              type: 'number',
              format: 'float',
              example: 999.99,
              minimum: 0.01,
              description: 'Required. Must be a positive number.',
            },
            category: {
              type: 'string',
              example: 'Electronics',
              maxLength: 100,
              description: 'Required. Max 100 characters.',
            },
            stock: {
              type: 'integer',
              example: 100,
              minimum: 0,
              default: 0,
              description: 'Optional. Defaults to 0.',
            },
          },
        },
        UpdateProductBody: {
          type: 'object',
          description: 'All fields are optional, but at least one must be provided.',
          minProperties: 1,
          properties: {
            name: { type: 'string', example: 'iPhone 15 Pro Max', maxLength: 255 },
            description: { type: 'string', example: 'Updated description', nullable: true },
            price: { type: 'number', format: 'float', example: 1099.99, minimum: 0.01 },
            category: { type: 'string', example: 'Electronics' },
            stock: { type: 'integer', example: 200, minimum: 0 },
          },
        },
        PaginatedProducts: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
            pagination: {
              type: 'object',
              properties: {
                total: { type: 'integer', example: 8, description: 'Total number of records' },
                page: { type: 'integer', example: 1, description: 'Current page' },
                limit: { type: 'integer', example: 10, description: 'Items per page' },
                totalPages: { type: 'integer', example: 1, description: 'Total pages' },
              },
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' },
            data: { $ref: '#/components/schemas/Product' },
          },
        },
        DeleteResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Product deleted successfully' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'price' },
                  message: {
                    type: 'string',
                    example: 'Price must be a positive number',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
