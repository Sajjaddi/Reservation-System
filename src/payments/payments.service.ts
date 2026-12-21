import { randomInt, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BookingEntity, BookingStatus } from '../bookings/entities/booking.entity.js';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { RedisService } from '../redis/redis.service.js';
import { screeningSeatsKey } from '../screenings/screenings.service.js';
import { UserRole } from '../users/entities/user.entity.js';
import { InitiatePaymentDto } from './dto/initiate-payment.dto.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';
import { PaymentEntity, PaymentStatus } from './entities/payment.entity.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
    private readonly dataSource: DataSource,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Step 1 of the simulated payment gateway flow (similar to ZarinPal request).
   *
   * Key backend fundamentals demonstrated:
   * - Pessimistic write lock on the booking row prevents concurrent payment races.
   * - Server-side amount lookup: never accept payment amount from the client.
   * - Expiration enforcement committed cleanly before throwing an HTTP error.
   */
  async initiate(userId: number, role: UserRole, dto: InitiatePaymentDto) {
    const result = await this.dataSource.transaction(async (manager) => {
      const booking = await manager
        .createQueryBuilder(BookingEntity, 'booking')
        .setLock('pessimistic_write', undefined, ['booking'])
        .leftJoinAndSelect('booking.user', 'user')
        .leftJoinAndSelect('booking.screening', 'screening')
        .where('booking.id = :id', { id: dto.booking_id })
        .getOne();

      if (!booking) {
        throw new NotFoundException(`Booking #${dto.booking_id} not found`);
      }

      if (role !== UserRole.ADMIN && booking.user.id !== userId) {
        throw new ForbiddenException('You can only pay for your own bookings');
      }

      if (booking.status !== BookingStatus.PENDING) {
        throw new BadRequestException(
          `Booking #${booking.id} cannot be paid (status: ${booking.status})`,
        );
      }

      const now = new Date();
      if (booking.expires_at < now) {
        await manager.delete(BookingSeatEntity, { booking: { id: booking.id } });
        booking.status = BookingStatus.EXPIRED;
        await manager.save(BookingEntity, booking);
        return {
          expired: true as const,
          bookingId: booking.id,
          screeningId: booking.screening?.id,
        };
      }

      const authority = `SIM-${randomUUID()}`;
      const payment = manager.create(PaymentEntity, {
        booking,
        amount: booking.total_amount,
        authority,
        status: PaymentStatus.INITIATED,
      });
      const savedPayment = await manager.save(PaymentEntity, payment);

      return {
        expired: false as const,
        payment_id: savedPayment.id,
        booking_id: booking.id,
        amount: savedPayment.amount,
        authority: savedPayment.authority,
        status: savedPayment.status,
        expires_at: booking.expires_at,
        next_step:
          'Call POST /payments/verify with this authority and simulate_success: true (or false to test retry).',
      };
    });

    if (result.expired) {
      if (result.screeningId) {
        await this.redisService.del(screeningSeatsKey(result.screeningId));
      }
      throw new BadRequestException(
        `Booking #${result.bookingId} has expired and its seats have been released`,
      );
    }

    return result;
  }

  /**
   * Step 2 of the simulated payment gateway flow (similar to ZarinPal verify/callback).
   *
   * Key backend fundamentals demonstrated:
   * - Idempotency: verifying an already-SUCCESS payment returns the original receipt safely.
   * - Pessimistic write lock on both payment and booking rows prevents double-verification.
   * - Failure handling: failed payment leaves booking PENDING so the user can retry before expires_at.
   * - Expiration handling: expired booking releases its seats and marks payment FAILED.
   */
  async verify(dto: VerifyPaymentDto) {
    const simulateSuccess = dto.simulate_success ?? true;

    const result = await this.dataSource.transaction(async (manager) => {
      const payment = await manager
        .createQueryBuilder(PaymentEntity, 'payment')
        .setLock('pessimistic_write', undefined, ['payment'])
        .leftJoinAndSelect('payment.booking', 'booking')
        .where('payment.authority = :authority', { authority: dto.authority })
        .getOne();

      if (!payment) {
        throw new NotFoundException(
          `Payment with authority "${dto.authority}" not found`,
        );
      }

      // Idempotent response if already verified successfully.
      if (payment.status === PaymentStatus.SUCCESS) {
        return {
          outcome: 'ALREADY_VERIFIED' as const,
          payment_id: payment.id,
          booking_id: payment.booking.id,
          amount: payment.amount,
          authority: payment.authority,
          ref_id: payment.ref_id,
          payment_status: payment.status,
          booking_status: BookingStatus.CONFIRMED,
        };
      }

      if (payment.status === PaymentStatus.FAILED) {
        throw new BadRequestException(
          `Payment "${payment.authority}" already failed. Initiate a new payment to retry.`,
        );
      }

      const booking = await manager
        .createQueryBuilder(BookingEntity, 'booking')
        .setLock('pessimistic_write', undefined, ['booking'])
        .leftJoinAndSelect('booking.screening', 'screening')
        .where('booking.id = :id', { id: payment.booking.id })
        .getOne();

      if (!booking) {
        throw new NotFoundException(`Booking #${payment.booking.id} not found`);
      }

      const now = new Date();
      if (booking.status !== BookingStatus.PENDING || booking.expires_at < now) {
        if (booking.status === BookingStatus.PENDING && booking.expires_at < now) {
          await manager.delete(BookingSeatEntity, { booking: { id: booking.id } });
          booking.status = BookingStatus.EXPIRED;
          await manager.save(BookingEntity, booking);
        }
        payment.status = PaymentStatus.FAILED;
        await manager.save(PaymentEntity, payment);
        return {
          outcome: 'EXPIRED_OR_INVALID' as const,
          bookingId: booking.id,
          bookingStatus: booking.status,
          screeningId: booking.screening?.id,
        };
      }

      if (simulateSuccess) {
        payment.status = PaymentStatus.SUCCESS;
        payment.ref_id = `REF-${randomInt(100000, 999999)}`;
        booking.status = BookingStatus.CONFIRMED;
        await manager.save(PaymentEntity, payment);
        await manager.save(BookingEntity, booking);

        return {
          outcome: 'SUCCESS' as const,
          payment_id: payment.id,
          booking_id: booking.id,
          screeningId: booking.screening?.id,
          amount: payment.amount,
          authority: payment.authority,
          ref_id: payment.ref_id,
          payment_status: payment.status,
          booking_status: booking.status,
        };
      }

      // Payment failed: keep booking PENDING so user can retry before expires_at.
      payment.status = PaymentStatus.FAILED;
      await manager.save(PaymentEntity, payment);

      return {
        outcome: 'FAILED' as const,
        payment_id: payment.id,
        booking_id: booking.id,
        amount: payment.amount,
        authority: payment.authority,
        payment_status: payment.status,
        booking_status: booking.status,
        expires_at: booking.expires_at,
        message: 'Simulated payment failed. Booking remains PENDING for retry before expiration.',
      };
    });

    if (result.outcome === 'EXPIRED_OR_INVALID') {
      if (result.screeningId) {
        await this.redisService.del(screeningSeatsKey(result.screeningId));
      }
      throw new BadRequestException(
        `Booking #${result.bookingId} is no longer payable (status: ${result.bookingStatus}); payment marked FAILED`,
      );
    }

    if (result.outcome === 'ALREADY_VERIFIED') {
      return {
        already_verified: true,
        payment_id: result.payment_id,
        booking_id: result.booking_id,
        amount: result.amount,
        authority: result.authority,
        ref_id: result.ref_id,
        payment_status: result.payment_status,
        booking_status: result.booking_status,
      };
    }

    if (result.outcome === 'SUCCESS') {
      if (result.screeningId) {
        await this.redisService.del(screeningSeatsKey(result.screeningId));
      }
      return {
        already_verified: false,
        payment_id: result.payment_id,
        booking_id: result.booking_id,
        amount: result.amount,
        authority: result.authority,
        ref_id: result.ref_id,
        payment_status: result.payment_status,
        booking_status: result.booking_status,
      };
    }

    return {
      payment_id: result.payment_id,
      booking_id: result.booking_id,
      amount: result.amount,
      authority: result.authority,
      payment_status: result.payment_status,
      booking_status: result.booking_status,
      expires_at: result.expires_at,
      message: result.message,
    };
  }

  findMyPayments(userId: number) {
    return this.paymentRepository.find({
      where: { booking: { user: { id: userId } } },
      relations: { booking: true },
      order: { created_at: 'DESC' },
    });
  }

  findAll() {
    return this.paymentRepository.find({
      relations: { booking: { user: true } },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number, userId: number, role: UserRole) {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: { booking: { user: true } },
    });
    if (!payment) {
      throw new NotFoundException(`Payment #${id} not found`);
    }
    if (role !== UserRole.ADMIN && payment.booking.user.id !== userId) {
      throw new ForbiddenException('You can only view your own payments');
    }
    return payment;
  }
}
