import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { ScreeningEntity } from '../screenings/entities/screening.entity.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { BookingEntity } from './entities/booking.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BookingEntity,
      BookingSeatEntity,
      ScreeningEntity,
      SeatEntity,
      UserEntity,
    ]),
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
