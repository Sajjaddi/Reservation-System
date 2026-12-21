# Cinema Reservation & Simulated Payment System

A NestJS + TypeORM + PostgreSQL + Redis backend simulating cinema seat reservations, a 2-step payment gateway (similar to ZarinPal), Cache-Aside caching, and distributed rate limiting.

## Live Demo

- **Live Swagger UI:** [https://reservation-system-lm8p.onrender.com/api](https://reservation-system-lm8p.onrender.com/api)
- **OpenAPI JSON:** [https://reservation-system-lm8p.onrender.com/api-json](https://reservation-system-lm8p.onrender.com/api-json)

> *Note: Hosted on Render's free tier — the first request after inactivity may take ~30–50 seconds to wake up.*

## Documentation

- **Local Swagger UI:** `http://localhost:3000/api` (when running locally)
- **Local OpenAPI JSON:** `http://localhost:3000/api-json`
- **Architecture & Backend Fundamentals Guide:** [docs/ARCHITECTURE_AND_GUIDE.md](./docs/ARCHITECTURE_AND_GUIDE.md)

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and adjust PostgreSQL, Redis, and JWT settings:
   ```bash
   cp .env.example .env
   ```

3. **Start PostgreSQL and Redis** (example Redis via Docker):
   ```bash
   docker run -d --name redis-reservation -p 6379:6379 redis:7-alpine
   ```
   *(If Redis is not running, the app gracefully falls back to PostgreSQL.)*

4. **Run the application:**
   ```bash
   npm run start:dev
   ```

5. **Open Swagger:** `http://localhost:3000/api`

## Scripts

```bash
npm run build      # Compile TypeScript via Nest CLI
npm run lint       # Run oxlint across src/ and test/
npm test           # Run Vitest unit tests
npm run test:e2e   # Run e2e tests (requires PostgreSQL)
npm run start:dev  # Start in watch mode
npm run start:prod # Run compiled dist/main.js
```

## Key Features & Backend Concepts

- **ACID Transactions** (`dataSource.transaction`) for atomic seat holds & releases
- **Double-Booking Prevention** (`UNIQUE(screening_id, seat_id)` + PG `23505` -> `409 Conflict`)
- **Pessimistic Write Locking** (`SELECT ... FOR UPDATE`) during booking cancellation & payment verification
- **Idempotent 2-Step Payment Flow** (`POST /payments/initiate` & `POST /payments/verify`)
- **Server-Side Pricing & Seat Hold Expiration** (`BOOKING_HOLD_MINUTES`)
- **Redis Cache-Aside Caching** with TTL & write invalidation (movies, halls, screenings, and live seat maps)
- **Distributed Rate Limiting** (`@nestjs/throttler` with custom Redis storage and stricter auth/booking/payment limits)
- **JWT Authentication & Role-Based Access Control** (`USER` / `ADMIN`)
