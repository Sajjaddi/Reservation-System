import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingSeatEntity } from './entities/booking-seat.entity.js';

@Injectable()
export class BookingSeatsService {
  constructor(
    @InjectRepository(BookingSeatEntity)
    private readonly bookingSeatRepository: Repository<BookingSeatEntity>,
  ) {}

  findAll(screeningId?: number) {
    return this.bookingSeatRepository.find({
      where: screeningId ? { screening: { id: screeningId } } : undefined,
      relations: { booking: true, seat: true, screening: true },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number) {
    const record = await this.bookingSeatRepository.findOne({
      where: { id },
      relations: { booking: true, seat: true, screening: true },
    });
    if (!record) {
      throw new NotFoundException(`BookingSeat #${id} not found`);
    }
    return record;
  }
}
