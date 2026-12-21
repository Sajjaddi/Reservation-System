import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingSeatsService } from './booking-seats.service.js';
import { BookingSeatEntity } from './entities/booking-seat.entity.js';

describe('BookingSeatsService', () => {
  let service: BookingSeatsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingSeatsService,
        { provide: getRepositoryToken(BookingSeatEntity), useValue: { find: vi.fn(), findOne: vi.fn() } },
      ],
    }).compile();

    service = module.get<BookingSeatsService>(BookingSeatsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
