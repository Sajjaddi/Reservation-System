# Cinema Reservation & Simulated Payment System

A NestJS + TypeORM + PostgreSQL backend simulating cinema seat reservations and a 2-step payment gateway (similar to ZarinPal), built to practice core backend engineering fundamentals.

## Documentation

- **Interactive Swagger UI:** `http://localhost:3000/api` (when running)
- **OpenAPI JSON:** `http://localhost:3000/api-json`
- **Architecture & Backend Fundamentals Guide:** [docs/ARCHITECTURE_AND_GUIDE.md](./docs/ARCHITECTURE_AND_GUIDE.md)

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and adjust PostgreSQL and JWT settings:
   ```bash
   cp .env.example .env
   ```

3. **Start PostgreSQL** and ensure the database (`reservation_system` by default) exists.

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

## Key Backend Concepts Covered

- **ACID Transactions** (`dataSource.transaction`)
- **Double-Booking Prevention** (`UNIQUE(screening_id, seat_id)` + PG `23505` -> `409 Conflict`)
- **Pessimistic Write Locking** (`setLock('pessimistic_write')`)
- **Idempotent Payment Verification** (`POST /payments/verify`)
- **Server-Side Pricing & Seat Hold Expiration** (`BOOKING_HOLD_MINUTES`)
- **JWT Authentication & Role-Based Access Control** (`USER` / `ADMIN`)
