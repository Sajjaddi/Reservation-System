import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, LessThan, Repository } from 'typeorm';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { RedisService } from '../redis/redis.service.js';
import { screeningSeatsKey } from '../screenings/screenings.service.js';
import { ScreeningEntity } from '../screenings/entities/screening.entity.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { UserEntity, UserRole } from '../users/entities/user.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingEntity, BookingStatus } from './entities/booking.entity.js';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Reserves one or more seats atomically inside a database transaction.
   *
   * Key backend fundamentals demonstrated:
   * 1. ACID transaction: booking + booking_seats succeed or roll back together.
   * 2. Lazy expiration cleanup: expired PENDING holds are released before inserting.
   * 3. Server-side pricing: total_amount is calculated from screening.ticket_price.
   * 4. Race-condition safety: PostgreSQL UNIQUE(screening_id, seat_id) catches
   *    concurrent double-bookings with error code 23505 -> 409 Conflict.
   */
  async create(userId: number, dto: CreateBookingDto) {
    const holdMinutes = Number(
      this.configService.get<string | number>('BOOKING_HOLD_MINUTES', 10),
    );

    try {
      const bookingResult = await this.dataSource.transaction(async (manager) => {
        const user = await manager.findOneBy(UserEntity, { id: userId });
        if (!user) {
          throw new NotFoundException(`User #${userId} not found`);
        }

        const screening = await manager.findOne(ScreeningEntity, {
          where: { id: dto.screening_id },
          relations: { hall: true, movie: true },
        });
        if (!screening) {
          throw new NotFoundException(`Screening #${dto.screening_id} not found`);
        }

        const now = new Date();
        if (screening.starts_at <= now) {
          throw new BadRequestException(
            'Cannot reserve seats for a screening that has already started',
          );
        }

        // Release any expired PENDING bookings for this screening first.
        const expired = await manager.find(BookingEntity, {
          where: {
            screening: { id: screening.id },
            status: BookingStatus.PENDING,
            expires_at: LessThan(now),
          },
          select: { id: true },
        });
        if (expired.length > 0) {
          const expiredIds = expired.map((b) => b.id);
          await manager.delete(BookingSeatEntity, {
            booking: { id: In(expiredIds) },
          });
          await manager.update(
            BookingEntity,
            { id: In(expiredIds) },
            { status: BookingStatus.EXPIRED },
          );
        }

        // Validate all requested seats exist and belong to the screening's hall.
        const seats = await manager.find(SeatEntity, {
          where: { id: In(dto.seat_ids) },
          relations: { hall: true },
        });

        if (seats.length !== dto.seat_ids.length) {
          throw new NotFoundException('One or more requested seats do not exist');
        }

        const invalidSeat = seats.find((s) => s.hall.id !== screening.hall.id);
        if (invalidSeat) {
          throw new BadRequestException(
            `Seat #${invalidSeat.id} does not belong to hall #${screening.hall.id}`,
          );
        }

        const expiresAt = new Date(now.getTime() + holdMinutes * 60 * 1000);
        const totalAmount = seats.length * screening.ticket_price;

        const booking = manager.create(BookingEntity, {
          user,
          screening,
          status: BookingStatus.PENDING,
          total_amount: totalAmount,
          expires_at: expiresAt,
        });
        const savedBooking = await manager.save(BookingEntity, booking);

        const bookingSeats = seats.map((seat) =>
          manager.create(BookingSeatEntity, {
            booking: savedBooking,
            seat,
            screening,
            price: screening.ticket_price,
          }),
        );
        await manager.save(BookingSeatEntity, bookingSeats);

        return {
          id: savedBooking.id,
          status: savedBooking.status,
          total_amount: savedBooking.total_amount,
          expires_at: savedBooking.expires_at,
          created_at: savedBooking.created_at,
          screening_id: screening.id,
          movie_title: screening.movie.title,
          hall_name: screening.hall.name,
          seats: seats.map((s) => ({
            id: s.id,
            row_label: s.row_label,
            seat_number: s.seat_number,
            price: screening.ticket_price,
          })),
        };
      });

      await this.redisService.del(screeningSeatsKey(dto.screening_id));
      return bookingResult;
    } catch (error: unknown) {
      if ((error as { code?: string })?.code === '23505') {
        throw new ConflictException(
          'One or more selected seats are already reserved for this screening',
        );
      }
      throw error;
    }
  }

  findMyBookings(userId: number) {
    return this.bookingRepository.find({
      where: { user: { id: userId } },
      relations: {
        screening: { movie: true, hall: true },
        booking_seats: { seat: true },
        payments: true,
      },
      order: { created_at: 'DESC' },
    });
  }

  findAll() {
    return this.bookingRepository.find({
      relations: {
        user: true,
        screening: { movie: true, hall: true },
        booking_seats: { seat: true },
        payments: true,
      },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number, userId: number, role: UserRole) {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: {
        user: true,
        screening: { movie: true, hall: true },
        booking_seats: { seat: true },
        payments: true,
      },
    });
    if (!booking) {
      throw new NotFoundException(`Booking #${id} not found`);
    }
    if (role !== UserRole.ADMIN && booking.user.id !== userId) {
      throw new ForbiddenException('You can only view your own bookings');
    }
    return booking;
  }

  /**
   * Cancels a PENDING booking and deletes its booking_seats rows inside a transaction
   * so those seats immediately become available for other users.
   */
  async cancel(id: number, userId: number, role: UserRole) {
    const cancelResult = await this.dataSource.transaction(async (manager) => {
      const booking = await manager
        .createQueryBuilder(BookingEntity, 'booking')
        .setLock('pessimistic_write', undefined, ['booking'])
        .leftJoinAndSelect('booking.user', 'user')
        .leftJoinAndSelect('booking.screening', 'screening')
        .where('booking.id = :id', { id })
        .getOne();

      if (!booking) {
        throw new NotFoundException(`Booking #${id} not found`);
      }

      if (role !== UserRole.ADMIN && booking.user.id !== userId) {
        throw new ForbiddenException('You can only cancel your own bookings');
      }

      if (booking.status !== BookingStatus.PENDING) {
        throw new BadRequestException(
          `Only PENDING bookings can be cancelled (current status: ${booking.status})`,
        );
      }

      await manager.delete(BookingSeatEntity, { booking: { id: booking.id } });
      booking.status = BookingStatus.CANCELLED;
      await manager.save(BookingEntity, booking);

      return {
        id: booking.id,
        status: booking.status,
        screeningId: booking.screening?.id,
        message: 'Booking cancelled and held seats released',
      };
    });

    if (cancelResult.screeningId) {
      await this.redisService.del(screeningSeatsKey(cancelResult.screeningId));
    }

    return {
      id: cancelResult.id,
      status: cancelResult.status,
      message: cancelResult.message,
    };
  }

  /**
   * Releases all expired PENDING bookings across all screenings.
   * Useful as an admin maintenance endpoint or scheduled cron job.
   */
  async releaseExpired() {
    return this.dataSource.transaction(async (manager) => {
      const now = new Date();
      const expired = await manager.find(BookingEntity, {
        where: {
          status: BookingStatus.PENDING,
          expires_at: LessThan(now),
        },
        select: { id: true },
      });

      if (expired.length === 0) {
        return { released_count: 0, booking_ids: [] as number[] };
      }

      const ids = expired.map((b) => b.id);
      await manager.delete(BookingSeatEntity, { booking: { id: In(ids) } });
      await manager.update(
        BookingEntity,
        { id: In(ids) },
        { status: BookingStatus.EXPIRED },
      );

      return {
        released_count: ids.length,
        booking_ids: ids,
      };
    });
  }
}
