import {
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingEntity, BookingStatus } from '../bookings/entities/booking.entity.js';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { RedisService } from '../redis/redis.service.js';
import { UserRole } from '../users/entities/user.entity.js';
import { PaymentEntity, PaymentStatus } from './entities/payment.entity.js';
import { PaymentsService } from './payments.service.js';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let mockManager: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    createQueryBuilder: ReturnType<typeof vi.fn>;
  };

  const makeQb = (result: unknown) => ({
    setLock: vi.fn().mockReturnThis(),
    leftJoinAndSelect: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    getOne: vi.fn().mockResolvedValue(result),
  });

  beforeEach(async () => {
    mockManager = {
      create: vi.fn((_entity, data) => data),
      save: vi.fn(async (_entity, data) => ({ id: 55, ...data })),
      delete: vi.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: getRepositoryToken(PaymentEntity),
          useValue: { find: vi.fn(), findOne: vi.fn() },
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

    service = module.get<PaymentsService>(PaymentsService);
  });

  it('initiates a payment using server-side booking.total_amount', async () => {
    mockManager.createQueryBuilder.mockReturnValueOnce(
      makeQb({
        id: 1,
        status: BookingStatus.PENDING,
        total_amount: 300000,
        expires_at: new Date(Date.now() + 5 * 60 * 1000),
        user: { id: 7 },
      }),
    );

    const res = await service.initiate(7, UserRole.USER, { booking_id: 1 });

    expect(res.amount).toBe(300000);
    expect(res.status).toBe(PaymentStatus.INITIATED);
    expect(res.authority).toMatch(/^SIM-/);
  });

  it('rejects initiation for another user booking', async () => {
    mockManager.createQueryBuilder.mockReturnValueOnce(
      makeQb({
        id: 1,
        status: BookingStatus.PENDING,
        total_amount: 300000,
        expires_at: new Date(Date.now() + 5 * 60 * 1000),
        user: { id: 99 },
      }),
    );

    await expect(
      service.initiate(7, UserRole.USER, { booking_id: 1 }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('releases seats and marks EXPIRED when initiating payment on expired booking', async () => {
    const expiredBooking = {
      id: 1,
      status: BookingStatus.PENDING,
      total_amount: 300000,
      expires_at: new Date(Date.now() - 60 * 1000),
      user: { id: 7 },
    };
    mockManager.createQueryBuilder.mockReturnValueOnce(makeQb(expiredBooking));

    await expect(
      service.initiate(7, UserRole.USER, { booking_id: 1 }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(mockManager.delete).toHaveBeenCalledWith(BookingSeatEntity, {
      booking: { id: 1 },
    });
    expect(expiredBooking.status).toBe(BookingStatus.EXPIRED);
  });

  it('verifies a payment successfully and confirms the booking', async () => {
    const payment = {
      id: 55,
      authority: 'SIM-abc',
      amount: 300000,
      status: PaymentStatus.INITIATED,
      booking: { id: 1 },
    };
    const booking = {
      id: 1,
      status: BookingStatus.PENDING,
      expires_at: new Date(Date.now() + 5 * 60 * 1000),
    };
    mockManager.createQueryBuilder
      .mockReturnValueOnce(makeQb(payment))
      .mockReturnValueOnce(makeQb(booking));

    const res = await service.verify({
      authority: 'SIM-abc',
      simulate_success: true,
    });

    expect(res.payment_status).toBe(PaymentStatus.SUCCESS);
    expect(res.booking_status).toBe(BookingStatus.CONFIRMED);
    expect(res.ref_id).toMatch(/^REF-/);
    expect(mockManager.save).toHaveBeenCalledWith(BookingEntity, expect.objectContaining({ status: BookingStatus.CONFIRMED }));
  });

  it('is idempotent when verifying an already SUCCESS payment', async () => {
    mockManager.createQueryBuilder.mockReturnValueOnce(
      makeQb({
        id: 55,
        authority: 'SIM-abc',
        ref_id: 'REF-123456',
        amount: 300000,
        status: PaymentStatus.SUCCESS,
        booking: { id: 1 },
      }),
    );

    const res = await service.verify({ authority: 'SIM-abc' });

    expect(res.already_verified).toBe(true);
    expect(res.ref_id).toBe('REF-123456');
    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('marks payment FAILED and keeps booking PENDING when simulate_success is false', async () => {
    const payment = {
      id: 55,
      authority: 'SIM-fail',
      amount: 300000,
      status: PaymentStatus.INITIATED,
      booking: { id: 1 },
    };
    const booking = {
      id: 1,
      status: BookingStatus.PENDING,
      expires_at: new Date(Date.now() + 5 * 60 * 1000),
    };
    mockManager.createQueryBuilder
      .mockReturnValueOnce(makeQb(payment))
      .mockReturnValueOnce(makeQb(booking));

    const res = await service.verify({
      authority: 'SIM-fail',
      simulate_success: false,
    });

    expect(res.payment_status).toBe(PaymentStatus.FAILED);
    expect(res.booking_status).toBe(BookingStatus.PENDING);
  });
});
