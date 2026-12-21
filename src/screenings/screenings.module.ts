import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingEntity } from '../bookings/entities/booking.entity.js';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { HallEntity } from '../halls/entities/hall.entity.js';
import { MovieEntity } from '../movies/entities/movie.entity.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { ScreeningEntity } from './entities/screening.entity.js';
import { ScreeningsController } from './screenings.controller.js';
import { ScreeningsService } from './screenings.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ScreeningEntity,
      MovieEntity,
      HallEntity,
      SeatEntity,
      BookingEntity,
      BookingSeatEntity,
    ]),
  ],
  controllers: [ScreeningsController],
  providers: [ScreeningsService],
  exports: [ScreeningsService],
})
export class ScreeningsModule {}
