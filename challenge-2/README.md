# Challenge 3 – ExpressJS CRUD API

A production-ready REST API built with **TypeScript**, **Express.js**, **Sequelize**, and **PostgreSQL**, following the **Repository Pattern**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20 |
| Language | TypeScript 5 |
| Framework | Express.js 4 |
| ORM | Sequelize 6 |
| Database | PostgreSQL 16 |
| Validation | Joi |
| Container | Docker Compose |
| API Docs | Swagger UI (swagger-jsdoc + swagger-ui-express) |

---

## Swagger UI

Once the server is running, open **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)** in your browser.

You can:
- Browse all endpoints with full request/response schemas
- Click **"Try it out"** → **"Execute"** to test each API directly
- Download the raw OpenAPI spec at `http://localhost:3000/api-docs.json`

---

## Project Structure

```
src/
├── config/           # Sequelize configs (TS + JS for CLI)
├── database/
│   ├── migrations/   # DB migrations
│   └── seeders/      # DB seeders
├── interfaces/       # TypeScript interfaces & types
├── dto/              # Data Transfer Objects
├── models/           # Sequelize models
├── repositories/     # Repository pattern (data access layer)
├── services/         # Business logic layer
├── controllers/      # HTTP request handlers
├── routes/           # Route definitions
├── middlewares/      # Validation & error handlers
└── validators/       # Joi schemas
```

---

## Prerequisites

- [Docker](https://www.docker.com/) & Docker Compose
- Node.js 20+ (for local dev)

---

## Configuration

Copy `.env.example` to `.env` and adjust if needed:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | App environment |
| `PORT` | `3000` | HTTP port |
| `DB_HOST` | `postgres` | PostgreSQL host (use `localhost` for local dev) |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `products_db` | Database name |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | `postgres` | Database password |

> **Note:** When running with Docker Compose, `DB_HOST` must be `postgres` (the service name). When running locally without Docker, change it to `localhost`.

---

## Running with Docker Compose (Recommended)

```bash
# 1. Start all services (PostgreSQL + App)
docker-compose up -d

# 2. Run migrations
docker-compose exec app npm run migrate

# 3. Run seeders (optional – loads demo data)
docker-compose exec app npm run seed

# 4. API is available at http://localhost:3000
```

### Stop & remove containers

```bash
docker-compose down

# Also remove volumes (wipes DB data)
docker-compose down -v
```

---

## Running Locally (without Docker)

### Requirements
- PostgreSQL running locally on port 5432
- Update `.env`: set `DB_HOST=localhost`

```bash
# 1. Install dependencies
npm install

# 2. Run migrations
npm run migrate

# 3. Run seeders (optional)
npm run seed

# 4. Start dev server (hot-reload)
npm run dev
```

### Build for production

```bash
npm run build
npm start
```

---

## Migration & Seed Commands

| Command | Description |
|---------|-------------|
| `npm run migrate` | Run all pending migrations |
| `npm run migrate:undo` | Undo the last migration |
| `npm run seed` | Run all seeders |
| `npm run seed:undo` | Undo all seeders |

---

## API Reference

### Base URL: `http://localhost:3000/api`

### Health Check
```
GET /health
```

---

### Products

#### List Products
```
GET /api/products
```

**Query Parameters (all optional):**

| Param | Type | Description |
|-------|------|-------------|
| `name` | string | Filter by name (case-insensitive partial match) |
| `category` | string | Filter by category (case-insensitive partial match) |
| `minPrice` | number | Minimum price |
| `maxPrice` | number | Maximum price |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10, max: 100) |

**Response 200:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 8,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

#### Get Product by ID
```
GET /api/products/:id
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "MacBook Pro 14\"",
    "description": "Apple MacBook Pro with M3 chip",
    "price": "1999.99",
    "category": "Electronics",
    "stock": 50,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Response 404:**
```json
{ "success": false, "message": "Product with id 999 not found" }
```

---

#### Create Product
```
POST /api/products
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "iPhone 15 Pro",
  "description": "Latest iPhone with A17 Pro chip",
  "price": 999.99,
  "category": "Electronics",
  "stock": 100
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `name` | string | ✅ | max 255 chars |
| `description` | string | ❌ | max 1000 chars |
| `price` | number | ✅ | positive, 2 decimal places |
| `category` | string | ✅ | max 100 chars |
| `stock` | integer | ❌ | min 0, default 0 |

**Response 201:**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": { ... }
}
```

---

#### Update Product
```
PUT /api/products/:id
Content-Type: application/json
```

**Request Body** (all fields optional, at least one required):
```json
{
  "price": 899.99,
  "stock": 150
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": { ... }
}
```

---

#### Delete Product
```
DELETE /api/products/:id
```

**Response 200:**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## Example Requests (curl)

```bash
# List all products
curl http://localhost:3000/api/products

# Filter by category and price range
curl "http://localhost:3000/api/products?category=Electronics&minPrice=100&maxPrice=1000&page=1&limit=5"

# Get one product
curl http://localhost:3000/api/products/1

# Create a product
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","price":29.99,"category":"Accessories","stock":10}'

# Update a product
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price":1899.99,"stock":45}'

# Delete a product
curl -X DELETE http://localhost:3000/api/products/1
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    { "field": "price", "message": "Price must be a positive number" }
  ]
}
```

| Status Code | Meaning |
|-------------|---------|
| 400 | Validation error |
| 404 | Resource not found |
| 500 | Internal server error |
