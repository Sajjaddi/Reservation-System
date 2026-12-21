# Cinema Reservation & Simulated Payment System — Architecture & Backend Fundamentals Guide

This project simulates a cinema seat reservation and ZarinPal-style 2-step payment gateway using **NestJS**, **TypeORM**, **PostgreSQL**, **JWT Auth**, **Swagger (OpenAPI)**, and **Vitest**.

Every core module is designed to teach a real backend engineering fundamental.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ booking : places
    movies ||--o{ screenings : shown_in
    halls ||--o{ seats : contains
    halls ||--o{ screenings : hosts
    screenings ||--o{ booking : receives
    booking ||--o{ booking_seats : holds
    seats ||--o{ booking_seats : reserved_as
    screenings ||--o{ booking_seats : scopes
    booking ||--o{ payments : paid_by

    users {
        int id PK
        string username
        string password "select: false (bcrypt hash)"
        string phone_number UK
        enum role "user | admin"
    }
    halls {
        int id PK
        string name
        int capacity
    }
    seats {
        int id PK
        string row_label
        int seat_number
        int hall_id FK
    }
    movies {
        int id PK
        string title
        int duration_minutes
    }
    screenings {
        int id PK
        timestamptz starts_at
        timestamptz ends_at
        int ticket_price
        int movie_id FK
        int hall_id FK
    }
    booking {
        int id PK
        enum status "PENDING | CONFIRMED | EXPIRED | CANCELLED"
        int total_amount
        timestamptz expires_at
        int user_id FK
        int screening_id FK
    }
    booking_seats {
        int id PK
        int price
        int booking_id FK "ON DELETE CASCADE"
        int seat_id FK
        int screening_id FK "UNIQUE(screening_id, seat_id)"
    }
    payments {
        int id PK
        int amount
        string authority UK "SIM-<uuid>"
        string ref_id "REF-<6 digits> nullable"
        enum status "INITIATED | SUCCESS | FAILED"
        int booking_id FK
    }
```

---

## 2. Reservation & Simulated Payment Flow

```mermaid
sequenceDiagram
    participant U as User (Swagger / Client)
    participant B as Bookings API
    participant P as Payments API
    participant DB as PostgreSQL

    U->>B: POST /bookings { screening_id, seat_ids }
    B->>DB: BEGIN TRANSACTION
    B->>DB: Release expired PENDING bookings
    B->>DB: Validate seats belong to screening hall
    B->>DB: INSERT booking (PENDING, expires_at = +10m, server total_amount)
    B->>DB: INSERT booking_seats (UNIQUE screening_id + seat_id)
    alt Seat already taken (PG 23505)
        DB-->>B: Unique Violation 23505
        B-->>U: 409 Conflict
    else Seats held
        DB-->>B: COMMIT
        B-->>U: 201 Created (booking_id, total_amount, expires_at)
    end

    U->>P: POST /payments/initiate { booking_id }
    P->>DB: BEGIN + SELECT booking FOR UPDATE
    P->>DB: Verify owner, status=PENDING, not expired
    P->>DB: INSERT payment (INITIATED, authority=SIM-..., amount=booking.total_amount)
    P-->>U: 201 Created { authority, amount }

    U->>P: POST /payments/verify { authority, simulate_success }
    P->>DB: BEGIN + SELECT payment & booking FOR UPDATE
    alt Already SUCCESS
        P-->>U: 200 OK { already_verified: true, ref_id }
    else simulate_success = true
        P->>DB: UPDATE payment=SUCCESS, ref_id=REF-xxxxxx; booking=CONFIRMED
        P-->>U: 200 OK { payment_status: SUCCESS, booking_status: CONFIRMED }
    else simulate_success = false
        P->>DB: UPDATE payment=FAILED (booking stays PENDING for retry!)
        P-->>U: 200 OK { payment_status: FAILED, booking_status: PENDING }
    end
```

---

## 3. Six Backend Fundamentals Demonstrated

### 1. ACID Transactions (`dataSource.transaction`)
- **Where:** `src/bookings/bookings.service.ts`, `src/payments/payments.service.ts`, `src/halls/halls.service.ts`, `src/screenings/screenings.service.ts`
- **Why it matters:** Creating a `booking` and its `booking_seats` rows must succeed or fail together. If inserting a seat fails, PostgreSQL rolls back the booking row automatically so no orphan records remain.

### 2. Race-Condition & Double-Booking Prevention (`UNIQUE` + PG `23505`)
- **Where:** `src/booking_seats/entities/booking-seat.entity.ts` (`@Unique(['screening', 'seat'])`), `src/bookings/bookings.service.ts`
- **Why it matters:** Checking "is seat available?" in application code alone fails when two users click "Book" at the same millisecond. The database unique constraint enforces correctness at the storage layer, and the service catches PostgreSQL error code `23505` to return `409 Conflict`.
- **Releasing seats:** When a booking is `CANCELLED` or `EXPIRED`, its `booking_seats` rows are deleted inside a transaction so those seats can be booked again.

### 3. Pessimistic Write Locking (`SELECT ... FOR UPDATE`)
- **Where:** `src/payments/payments.service.ts` (`setLock('pessimistic_write')`), `src/bookings/bookings.service.ts` (`cancel`)
- **Why it matters:** Prevents two concurrent requests from modifying the same booking or verifying the same payment simultaneously.

### 4. Idempotent Payment Verification
- **Where:** `src/payments/payments.service.ts` (`verify`)
- **Why it matters:** Payment gateways often retry webhooks/callbacks. If `verify` is called twice with the same `authority` after success, it returns `{ already_verified: true, ... }` without double-charging or mutating state.

### 5. Server-Side Pricing & Hold Expiration
- **Where:** `src/bookings/bookings.service.ts` (`total_amount = seats.length * screening.ticket_price`), `src/payments/payments.service.ts` (`amount = booking.total_amount`)
- **Why it matters:** Never trust prices or amounts sent by the client. Also notice the transaction commit subtlety in `PaymentsService`: when a booking is found expired, the transaction **commits** the `EXPIRED` status and deleted `booking_seats` *before* throwing `BadRequestException` — otherwise throwing inside the callback would roll back the cleanup!

### 6. Authentication, RBAC & Validation
- **Where:** `src/auth/guards/jwt-auth.guard.ts`, `src/auth/guards/roles.guard.ts`, `src/main.ts` (`ValidationPipe`)
- **Why it matters:** Passwords are hashed with `bcrypt` and hidden by default (`select: false`). Admin-only mutations (`POST /halls`, `POST /movies`, `POST /screenings`, `POST /halls/:id/seats/generate`) require `@Roles(UserRole.ADMIN)`. Global `ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true` rejects unexpected fields.

---

## 4. End-to-End Swagger Walkthrough

Start the server (`npm run start:dev`), then open **http://localhost:3000/api** in your browser.

1. **Register a user:** `POST /auth/register` — copy `access_token` and click **Authorize** in Swagger (`Bearer <token>`).
2. **Promote a user to Admin (for setup endpoints):**
   ```sql
   UPDATE users SET role = 'admin' WHERE phone_number = '09123456789';
   ```
   Then call `POST /auth/login` again so the new JWT contains `role: "admin"`, and update **Authorize**.
3. **Create a hall:** `POST /halls` (e.g. `{ "name": "IMAX Hall 1", "capacity": 20 }`).
4. **Generate seats:** `POST /halls/1/seats/generate` (e.g. `{ "rows": ["A", "B"], "seats_per_row": 5 }`).
5. **Create a movie:** `POST /movies` (e.g. `{ "title": "Interstellar", "duration_minutes": 169 }`).
6. **Schedule a screening:** `POST /screenings` with a future `starts_at` and `ends_at`.
7. **Inspect live seat map:** `GET /screenings/1/seats` (all seats show `AVAILABLE`).
8. **Hold seats:** `POST /bookings` with `{ "screening_id": 1, "seat_ids": [1, 2] }`.
   - Call `GET /screenings/1/seats` again: seats 1 & 2 now show `HELD`.
   - Try `POST /bookings` again for seat 1: you get **409 Conflict**.
9. **Initiate payment:** `POST /payments/initiate` with `{ "booking_id": 1 }`. Copy the returned `authority`.
10. **Simulate failure & retry:**
    - Call `POST /payments/verify` with `{ "authority": "<authority>", "simulate_success": false }`.
    - Notice payment is `FAILED` while booking remains `PENDING` so you can retry!
    - Call `POST /payments/initiate` again to get a new `authority`.
11. **Simulate success & test idempotency:**
    - Call `POST /payments/verify` with `{ "authority": "<new_authority>", "simulate_success": true }`.
    - Booking becomes `CONFIRMED` and seats 1 & 2 become `BOOKED`.
    - Call `POST /payments/verify` with the exact same `authority` a second time: returns `already_verified: true`.

---

## 5. Useful API Endpoints

| Area | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| Health | `GET /` | Public | Basic service status |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/profile` | Public / JWT | Registration, login, profile |
| Halls | `GET /halls`, `POST /halls`, `POST /halls/:id/seats/generate` | Public / Admin | Hall CRUD + bulk seat creation |
| Movies | `GET /movies`, `POST /movies`, `PATCH /movies/:id`, `DELETE /movies/:id` | Public / Admin | Movie catalog |
| Screenings | `GET /screenings`, `GET /screenings/:id/seats`, `POST /screenings` | Public / Admin | Overlap-checked schedules + live seat map |
| Bookings | `POST /bookings`, `GET /bookings/my`, `POST /bookings/:id/cancel`, `POST /bookings/release-expired` | JWT / Admin | Transactional seat holds & release |
| Booking Seats | `GET /booking-seats`, `GET /booking-seats/:id` | Admin | Inspect active seat locks |
| Payments | `POST /payments/initiate`, `POST /payments/verify`, `GET /payments/my` | JWT / Callback | Simulated 2-step gateway |
