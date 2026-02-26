# Payment Admin Backend

## Overview

Production-ready backend for the Payment Admin Application built with Node.js, TypeScript, Express, Prisma, PostgreSQL, and Redis. Features clean architecture, RBAC, JWT authentication with refresh tokens, OpenTelemetry tracing, Swagger documentation, and comprehensive test coverage.

## Architecture

- **Clean Architecture**: Controller → Service → Repository pattern
- **Tech Stack**: Node.js + TypeScript + Express + Prisma + PostgreSQL + Redis
- **Security**: Helmet, CORS, rate limiting, input validation (Zod), bcrypt password hashing
- **Auth**: JWT access + refresh tokens with rotation strategy
- **Authorization**: Role-Based Access Control (SUPER_ADMIN, ADMIN, AUDITOR)
- **Observability**: Pino structured logging, OpenTelemetry, Prometheus metrics
- **API Docs**: Swagger UI at `/docs`
- **Testing**: Jest + Supertest (unit + integration)

## Features

### Authentication Module
- Register admin users
- Login with email/password
- JWT access token (15m) + refresh token (7d)
- Token rotation on refresh
- Secure logout with token revocation

### Payments Module
- Create payment (PENDING status)
- Approve payment (permission required)
- Reject payment (permission required)
- Get payment by ID
- List payments with pagination and status filtering
- Redis-backed caching with version-based invalidation

### Transactions & Audit Module
- View all transactions
- Audit logs for admin actions
- Automatic audit trail for write operations

## Quick Start

### Prerequisites
- Node.js 20+ LTS
- Docker Desktop (for PostgreSQL + Redis)

### Setup

1. **Clone and install dependencies**
```bash
npm install
```

2. **Configure environment**
```bash
Copy-Item .env.example .env
# Update JWT secrets in .env (replace 'replace_me_*' values)
```

3. **Start infrastructure**
```bash
docker-compose up -d postgres redis
```

4. **Run database migrations**
```bash
npm run prisma:generate
npm run prisma:migrate
```

5. **Start development server**
```bash
npm run dev
# Server runs at http://localhost:3000
# API docs at http://localhost:3000/docs
```

### First Admin Setup
The first registered user automatically becomes SUPER_ADMIN.

```bash
POST http://localhost:3000/auth/register
{
	"email": "admin@example.com",
	"password": "StrongPassword123"
}
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build production bundle
- `npm run start` - Start production server
- `npm run test` - Run all tests
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run lint` - Lint codebase

## Testing

```bash
# Create test database
docker exec paymentadminbackend-postgres-1 psql -U postgres -c "CREATE DATABASE payment_admin_test;"

# Run migrations on test database
$env:DATABASE_URL='postgresql://postgres:postgres@localhost:5432/payment_admin_test'
npx.cmd prisma migrate deploy

# Run tests
npm run test
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new admin
- `POST /auth/login` - Login (returns access token)
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout and revoke refresh token

### Users (authenticated)
- `GET /users` - List all users
- `GET /users/:id` - Get user by ID

### Payments (authenticated)
- `POST /payments` - Create payment
- `PATCH /payments/:id/approve` - Approve payment
- `PATCH /payments/:id/reject` - Reject payment
- `GET /payments/:id` - Get payment details
- `GET /payments?status=PENDING&page=1&pageSize=20` - List payments

### Transactions (authenticated)
- `GET /transactions` - List all transactions
- `GET /transactions/audit-logs` - List audit logs

### System
- `GET /health` - Health check (DB + Redis)
- `GET /metrics` - Prometheus metrics

## Permissions

| Role | Permissions |
|------|-------------|
| SUPER_ADMIN | All permissions |
| ADMIN | Create, approve, reject, read payments; view transactions and audits |
| AUDITOR | Read payments, view transactions and audits |

## Docker

### Development
```bash
docker-compose up -d postgres redis
```

### Production
```bash
docker-compose up -d
```

## Project Structure

```
src/
	config/          # Environment, logger, Swagger, rate limiting
	infrastructure/  # Prisma, Redis, metrics, telemetry
	middleware/      # Auth, RBAC, validation, error handling
	modules/
		auth/          # Authentication logic
		users/         # User management
		roles/         # RBAC permissions
		payments/      # Payment workflows
		transactions/  # Transaction & audit logs
	utils/           # Shared utilities
	app.ts           # Express app setup
	server.ts        # Server entry point
tests/             # Unit and integration tests
prisma/            # Database schema and migrations
```

## Environment Variables

See [.env.example](.env.example) for all available configuration options.

**Critical**: Update `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong random values before deploying.

## License

MIT
