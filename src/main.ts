import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Cinema Reservation & Simulated Payment API')
    .setDescription(
      [
        'Educational backend API demonstrating core backend engineering fundamentals:',
        '- **ACID Transactions** when creating bookings and releasing expired seats',
        '- **Concurrency & Double-Booking Prevention** via PostgreSQL `UNIQUE(screening_id, seat_id)`',
        '- **Pessimistic Write Locking** (`SELECT ... FOR UPDATE`) during payment initiation, verification, and cancellation',
        '- **Idempotent Payment Verification** with a ZarinPal-style 2-step `initiate` -> `verify` flow',
        '- **Server-Side Pricing & Seat Hold Expiration** (`BOOKING_HOLD_MINUTES`)',
        '- **JWT Authentication & Role-Based Access Control** (`USER` / `ADMIN`)',
        '',
        'See `docs/ARCHITECTURE_AND_GUIDE.md` in the repository for diagrams and a step-by-step walkthrough.',
      ].join('\n'),
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('Auth', 'Register, login, and inspect the current user profile')
    .addTag('Users', 'User management (Admin only for list/update/delete)')
    .addTag('Halls', 'Cinema halls and bulk seat generation')
    .addTag('Movies', 'Movie catalog')
    .addTag('Screenings', 'Screening schedules and live seat availability')
    .addTag('Seats', 'Individual seat management')
    .addTag('Bookings', 'Transactional seat holds, cancellation, and expiry release')
    .addTag('Booking Seats', 'Admin inspection of active seat-lock rows')
    .addTag('Payments', '2-step simulated payment gateway (initiate & verify)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Application running on: http://localhost:${port}`);
  console.log(`Swagger UI available at: http://localhost:${port}/api`);
}
await bootstrap();
