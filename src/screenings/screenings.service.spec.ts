import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BookingEntity,
  BookingStatus,
} from '../bookings/entities/booking.entity.js';
import { HallEntity } from '../halls/entities/hall.entity.js';
import { MovieEntity } from '../movies/entities/movie.entity.js';
import { RedisService } from '../redis/redis.service.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { ScreeningEntity } from './entities/screening.entity.js';
import { ScreeningsService } from './screenings.service.js';

describe('ScreeningsService', () => {
  let service: ScreeningsService;
  let mockScreeningRepo: {
    createQueryBuilder: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };
  let mockMovieRepo: { findOneBy: ReturnType<typeof vi.fn> };
  let mockHallRepo: { findOneBy: ReturnType<typeof vi.fn> };
  let mockSeatRepo: { find: ReturnType<typeof vi.fn> };
  let mockManager: {
    find: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockScreeningRepo = {
      createQueryBuilder: vi.fn(),
      create: vi.fn((d) => d),
      save: vi.fn(async (d) => ({ id: 1, ...d })),
      findOne: vi.fn(),
    };
    mockMovieRepo = { findOneBy: vi.fn() };
    mockHallRepo = { findOneBy: vi.fn() };
    mockSeatRepo = { find: vi.fn() };
    mockManager = {
      find: vi.fn(),
      delete: vi.fn(),
      update: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScreeningsService,
        {
          provide: getRepositoryToken(ScreeningEntity),
          useValue: mockScreeningRepo,
        },
        {
          provide: getRepositoryToken(BookingEntity),
          useValue: { find: vi.fn() },
        },
        { provide: getRepositoryToken(MovieEntity), useValue: mockMovieRepo },
        { provide: getRepositoryToken(HallEntity), useValue: mockHallRepo },
        { provide: getRepositoryToken(SeatEntity), useValue: mockSeatRepo },
        {
          provide: DataSource,
          useValue: {
            transaction: vi.fn((cb: (m: typeof mockManager) => unknown) =>
              cb(mockManager),
            ),
          },
        },
        {
          provide: RedisService,
          useValue: {
            getJson: vi.fn().mockResolvedValue(null),
            setJson: vi.fn(),
            del: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ScreeningsService>(ScreeningsService);
  });

  it('rejects screening when ends_at is not after starts_at', async () => {
    await expect(
      service.create({
        movie_id: 1,
        hall_id: 1,
        starts_at: '2026-12-25T20:00:00.000Z',
        ends_at: '2026-12-25T19:00:00.000Z',
        ticket_price: 150000,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects overlapping screenings in the same hall', async () => {
    mockMovieRepo.findOneBy.mockResolvedValue({ id: 1 });
    mockHallRepo.findOneBy.mockResolvedValue({ id: 2 });
    mockScreeningRepo.createQueryBuilder.mockReturnValue({
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({ id: 99 }),
    });

    await expect(
      service.create({
        movie_id: 1,
        hall_id: 2,
        starts_at: '2026-12-25T18:00:00.000Z',
        ends_at: '2026-12-25T20:00:00.000Z',
        ticket_price: 150000,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns AVAILABLE, HELD, and BOOKED statuses in getSeatAvailability', async () => {
    mockScreeningRepo.findOne.mockResolvedValue({
      id: 1,
      ticket_price: 150000,
      starts_at: new Date(),
      movie: { title: 'Interstellar' },
      hall: { id: 2, name: 'IMAX 1' },
    });
    mockManager.find
      .mockResolvedValueOnce([]) // expired bookings
      .mockResolvedValueOnce([
        {
          seat: { id: 2 },
          booking: {
            id: 10,
            status: BookingStatus.PENDING,
            expires_at: new Date(),
          },
        },
        {
          seat: { id: 3 },
          booking: { id: 11, status: BookingStatus.CONFIRMED },
        },
      ]);
    mockSeatRepo.find.mockResolvedValue([
      { id: 1, row_label: 'A', seat_number: 1 },
      { id: 2, row_label: 'A', seat_number: 2 },
      { id: 3, row_label: 'A', seat_number: 3 },
    ]);

    const res = await service.getSeatAvailability(1);

    expect(res.total_seats).toBe(3);
    expect(res.available_count).toBe(1);
    expect(res.seats.map((s) => s.status)).toEqual([
      'AVAILABLE',
      'HELD',
      'BOOKED',
    ]);
  });
});
