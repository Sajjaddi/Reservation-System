import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingSeatsController } from './booking-seats.controller.js';
import { BookingSeatsService } from './booking-seats.service.js';
import { BookingSeatEntity } from './entities/booking-seat.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([BookingSeatEntity])],
  controllers: [BookingSeatsController],
  providers: [BookingSeatsService],
  exports: [BookingSeatsService],
})
export class BookingSeatsModule {}
