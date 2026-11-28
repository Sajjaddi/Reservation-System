import { Module } from '@nestjs/common';
import { BookingSeatsService } from './booking_seats.service.js';
import { BookingSeatsController } from './booking_seats.controller.js';

@Module({
  controllers: [BookingSeatsController],
  providers: [BookingSeatsService],
})
export class BookingSeatsModule {}
