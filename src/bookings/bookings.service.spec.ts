import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { RedisService } from '../redis/redis.service.js';
import { ScreeningEntity } from '../screenings/entities/screening.entity.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { UserEntity, UserRole } from '../users/entities/user.entity.js';
import { BookingsService } from './bookings.service.js';
import { BookingEntity, BookingStatus } from './entities/booking.entity.js';

describe('BookingsService', () => {
  let service: BookingsService;
  let mockManager: {
    findOneBy: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    createQueryBuilder: ReturnType<typeof vi.fn>;
  };
  let mockBookingRepo: {
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockManager = {
      findOneBy: vi.fn(),
      findOne: vi.fn(),
      find: vi.fn(),
      create: vi.fn((_entity, data) => data),
      save: vi.fn(async (_entity, data) =>
        Array.isArray(data)
          ? data
          : { id: 101, created_at: new Date(), ...data },
      ),
      delete: vi.fn().mockResolvedValue({ affected: 1 }),
      update: vi.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: vi.fn(),
    };

    mockBookingRepo = {
      find: vi.fn(),
      findOne: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: getRepositoryToken(BookingEntity),
          useValue: mockBookingRepo,
        },
        {
          provide: ConfigService,
          useValue: { get: vi.fn().mockReturnValue(10) },
        },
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

    service = module.get<BookingsService>(BookingsService);
  });

  it('creates a PENDING booking and calculates total_amount server-side', async () => {
    const futureStart = new Date(Date.now() + 60 * 60 * 1000);
    mockManager.findOneBy.mockResolvedValueOnce({ id: 1 } as UserEntity);
    mockManager.findOne.mockResolvedValueOnce({
      id: 5,
      starts_at: futureStart,
      ticket_price: 150000,
      hall: { id: 2, name: 'IMAX 1' },
      movie: { id: 3, title: 'Interstellar' },
    } as ScreeningEntity);
    mockManager.find
      .mockResolvedValueOnce([]) // expired bookings
      .mockResolvedValueOnce([
        { id: 10, row_label: 'A', seat_number: 1, hall: { id: 2 } },
        { id: 11, row_label: 'A', seat_number: 2, hall: { id: 2 } },
      ] as SeatEntity[]);

    const result = await service.create(1, {
      screening_id: 5,
      seat_ids: [10, 11],
    });

    expect(result.status).toBe(BookingStatus.PENDING);
    expect(result.total_amount).toBe(300000);
    expect(result.seats).toHaveLength(2);
    expect(mockManager.save).toHaveBeenCalledWith(
      BookingEntity,
      expect.any(Object),
    );
    expect(mockManager.save).toHaveBeenCalledWith(
      BookingSeatEntity,
      expect.arrayContaining([
        expect.objectContaining({ price: 150000 }),
        expect.objectContaining({ price: 150000 }),
      ]),
    );
  });

  it('throws 409 Conflict when PostgreSQL returns unique violation (23505)', async () => {
    const futureStart = new Date(Date.now() + 60 * 60 * 1000);
    mockManager.findOneBy.mockResolvedValueOnce({ id: 1 } as UserEntity);
    mockManager.findOne.mockResolvedValueOnce({
      id: 5,
      starts_at: futureStart,
      ticket_price: 100000,
      hall: { id: 2, name: 'IMAX 1' },
      movie: { id: 3, title: 'Dune' },
    } as ScreeningEntity);
    mockManager.find
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 10, row_label: 'A', seat_number: 1, hall: { id: 2 } },
      ] as SeatEntity[]);
    mockManager.save
      .mockResolvedValueOnce({ id: 101, status: BookingStatus.PENDING })
      .mockRejectedValueOnce({ code: '23505' });

    await expect(
      service.create(1, { screening_id: 5, seat_ids: [10] }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws BadRequestException when a seat belongs to another hall', async () => {
    const futureStart = new Date(Date.now() + 60 * 60 * 1000);
    mockManager.findOneBy.mockResolvedValueOnce({ id: 1 } as UserEntity);
    mockManager.findOne.mockResolvedValueOnce({
      id: 5,
      starts_at: futureStart,
      ticket_price: 100000,
      hall: { id: 2, name: 'IMAX 1' },
      movie: { id: 3, title: 'Dune' },
    } as ScreeningEntity);
    mockManager.find
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 99, row_label: 'B', seat_number: 1, hall: { id: 999 } },
      ] as SeatEntity[]);

    await expect(
      service.create(1, { screening_id: 5, seat_ids: [99] }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('prevents non-owner non-admin users from cancelling another user booking', async () => {
    const qb = {
      setLock: vi.fn().mockReturnThis(),
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 1,
        status: BookingStatus.PENDING,
        user: { id: 42 },
      }),
    };
    mockManager.createQueryBuilder.mockReturnValue(qb);

    await expect(service.cancel(1, 7, UserRole.USER)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('cancels a PENDING booking and deletes its booking_seats', async () => {
    const booking = {
      id: 1,
      status: BookingStatus.PENDING,
      user: { id: 7 },
    };
    const qb = {
      setLock: vi.fn().mockReturnThis(),
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue(booking),
    };
    mockManager.createQueryBuilder.mockReturnValue(qb);

    const res = await service.cancel(1, 7, UserRole.USER);

    expect(res.status).toBe(BookingStatus.CANCELLED);
    expect(mockManager.delete).toHaveBeenCalledWith(BookingSeatEntity, {
      booking: { id: 1 },
    });
  });

  it('releases expired PENDING bookings and deletes their held seats', async () => {
    mockManager.find.mockResolvedValueOnce([{ id: 11 }, { id: 12 }]);

    const res = await service.releaseExpired();

    expect(res).toEqual({ released_count: 2, booking_ids: [11, 12] });
    expect(mockManager.delete).toHaveBeenCalledTimes(1);
    expect(mockManager.update).toHaveBeenCalledTimes(1);
  });

  it('throws NotFoundException when findOne does not find a booking', async () => {
    mockBookingRepo.findOne.mockResolvedValue(null);
    await expect(
      service.findOne(999, 1, UserRole.ADMIN),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws BadRequestException for create booking when screening is finished', async () => {
    const pastScreening = new Date(Date.now() - 1000);
    mockManager.findOneBy.mockResolvedValueOnce({ id: 1 } as UserEntity);
    mockManager.findOne.mockResolvedValueOnce({
      id: 6,
      starts_at: pastScreening,
      ticket_price: 150000,
      hall: { id: 2, name: 'IMAX 1' },
      movie: { id: 3, title: 'Interstellar' },
    } as ScreeningEntity);

    await expect(
      service.create(1, { screening_id: 6, seat_ids: [10] }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
