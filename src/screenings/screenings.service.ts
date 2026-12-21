import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, LessThan, Repository } from 'typeorm';
import {
  BookingEntity,
  BookingStatus,
} from '../bookings/entities/booking.entity.js';
import { BookingSeatEntity } from '../booking_seats/entities/booking-seat.entity.js';
import { HallEntity } from '../halls/entities/hall.entity.js';
import { MovieEntity } from '../movies/entities/movie.entity.js';
import { RedisService } from '../redis/redis.service.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { CreateScreeningDto } from './dto/create-screening.dto.js';
import { UpdateScreeningDto } from './dto/update-screening.dto.js';
import { ScreeningEntity } from './entities/screening.entity.js';

export const SCREENINGS_ALL_KEY = 'screenings:all';
export const SCREENINGS_TTL_SECONDS = 120;
export const SCREENING_SEATS_TTL_SECONDS = 15;
export const screeningSeatsKey = (id: number) => `screenings:${id}:seats`;

@Injectable()
export class ScreeningsService {
  constructor(
    @InjectRepository(ScreeningEntity)
    private readonly screeningRepository: Repository<ScreeningEntity>,
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    @InjectRepository(MovieEntity)
    private readonly movieRepository: Repository<MovieEntity>,
    @InjectRepository(HallEntity)
    private readonly hallRepository: Repository<HallEntity>,
    @InjectRepository(SeatEntity)
    private readonly seatRepository: Repository<SeatEntity>,
    private readonly dataSource: DataSource,
    private readonly redisService: RedisService,
  ) {}

  async create(
    createScreeningDto: CreateScreeningDto,
  ): Promise<ScreeningEntity> {
    const startsAt = new Date(createScreeningDto.starts_at);
    const endsAt = new Date(createScreeningDto.ends_at);
    if (endsAt <= startsAt) {
      throw new BadRequestException('ends_at must be after starts_at');
    }

    const movie = await this.movieRepository.findOneBy({
      id: createScreeningDto.movie_id,
    });
    if (!movie) {
      throw new NotFoundException(
        `Movie #${createScreeningDto.movie_id} not found`,
      );
    }

    const hall = await this.hallRepository.findOneBy({
      id: createScreeningDto.hall_id,
    });
    if (!hall) {
      throw new NotFoundException(
        `Hall #${createScreeningDto.hall_id} not found`,
      );
    }

    // Prevent double-scheduling the same hall at overlapping times.
    const overlapping = await this.screeningRepository
      .createQueryBuilder('screening')
      .where('screening.hall_id = :hallId', { hallId: hall.id })
      .andWhere('screening.starts_at < :endsAt', { endsAt })
      .andWhere('screening.ends_at > :startsAt', { startsAt })
      .getOne();

    if (overlapping) {
      throw new ConflictException(
        `Hall #${hall.id} already has an overlapping screening (#${overlapping.id})`,
      );
    }

    const screening = this.screeningRepository.create({
      movie,
      hall,
      starts_at: startsAt,
      ends_at: endsAt,
      ticket_price: createScreeningDto.ticket_price,
    });

    const saved = await this.screeningRepository.save(screening);
    await this.redisService.del(SCREENINGS_ALL_KEY);
    return saved;
  }

  async findAll(): Promise<ScreeningEntity[]> {
    const cached =
      await this.redisService.getJson<ScreeningEntity[]>(SCREENINGS_ALL_KEY);
    if (cached) {
      return cached;
    }

    const screenings = await this.screeningRepository.find({
      relations: { movie: true, hall: true },
      order: { starts_at: 'ASC' },
    });
    await this.redisService.setJson(
      SCREENINGS_ALL_KEY,
      screenings,
      SCREENINGS_TTL_SECONDS,
    );
    return screenings;
  }

  async findOne(id: number): Promise<ScreeningEntity> {
    const screening = await this.screeningRepository.findOne({
      where: { id },
      relations: { movie: true, hall: true },
    });
    if (!screening) {
      throw new NotFoundException(`Screening #${id} not found`);
    }
    return screening;
  }

  async update(
    id: number,
    updateScreeningDto: UpdateScreeningDto,
  ): Promise<ScreeningEntity> {
    const screening = await this.findOne(id);
    if (updateScreeningDto.starts_at !== undefined) {
      screening.starts_at = new Date(updateScreeningDto.starts_at);
    }
    if (updateScreeningDto.ends_at !== undefined) {
      screening.ends_at = new Date(updateScreeningDto.ends_at);
    }
    if (screening.ends_at <= screening.starts_at) {
      throw new BadRequestException('ends_at must be after starts_at');
    }
    if (updateScreeningDto.ticket_price !== undefined) {
      screening.ticket_price = updateScreeningDto.ticket_price;
    }
    if (updateScreeningDto.movie_id !== undefined) {
      const movie = await this.movieRepository.findOneBy({
        id: updateScreeningDto.movie_id,
      });
      if (!movie) {
        throw new NotFoundException(
          `Movie #${updateScreeningDto.movie_id} not found`,
        );
      }
      screening.movie = movie;
    }
    if (updateScreeningDto.hall_id !== undefined) {
      const hall = await this.hallRepository.findOneBy({
        id: updateScreeningDto.hall_id,
      });
      if (!hall) {
        throw new NotFoundException(
          `Hall #${updateScreeningDto.hall_id} not found`,
        );
      }
      screening.hall = hall;
    }
    const saved = await this.screeningRepository.save(screening);
    await this.redisService.del(SCREENINGS_ALL_KEY, screeningSeatsKey(id));
    return saved;
  }

  async remove(id: number) {
    const screening = await this.findOne(id);
    await this.screeningRepository.remove(screening);
    await this.redisService.del(SCREENINGS_ALL_KEY, screeningSeatsKey(id));
    return { deleted: true, id };
  }

  /**
   * Returns every seat in the screening's hall along with its live availability status:
   * - AVAILABLE: no active booking holds this seat
   * - HELD: a non-expired PENDING booking holds this seat
   * - BOOKED: a CONFIRMED booking owns this seat
   */
  async getSeatAvailability(screeningId: number) {
    const cacheKey = screeningSeatsKey(screeningId);
    const cached = await this.redisService.getJson(cacheKey);
    if (cached) {
      return cached;
    }

    const screening = await this.findOne(screeningId);

    const activeBookingSeats = await this.dataSource.transaction(
      async (manager) => {
        const now = new Date();
        const expiredBookings = await manager.find(BookingEntity, {
          where: {
            screening: { id: screeningId },
            status: BookingStatus.PENDING,
            expires_at: LessThan(now),
          },
          select: { id: true },
        });

        if (expiredBookings.length > 0) {
          const expiredIds = expiredBookings.map((b) => b.id);
          await manager.delete(BookingSeatEntity, {
            booking: { id: In(expiredIds) },
          });
          await manager.update(
            BookingEntity,
            { id: In(expiredIds) },
            { status: BookingStatus.EXPIRED },
          );
        }

        return manager.find(BookingSeatEntity, {
          where: { screening: { id: screeningId } },
          relations: { seat: true, booking: true },
        });
      },
    );

    const allSeats = await this.seatRepository.find({
      where: { hall: { id: screening.hall.id } },
      order: { row_label: 'ASC', seat_number: 'ASC' },
    });

    const seatMap = new Map<number, BookingSeatEntity>();
    for (const bs of activeBookingSeats) {
      seatMap.set(bs.seat.id, bs);
    }

    const seats = allSeats.map((seat) => {
      const reserved = seatMap.get(seat.id);
      if (!reserved) {
        return {
          id: seat.id,
          row_label: seat.row_label,
          seat_number: seat.seat_number,
          status: 'AVAILABLE' as const,
        };
      }
      return {
        id: seat.id,
        row_label: seat.row_label,
        seat_number: seat.seat_number,
        status:
          reserved.booking.status === BookingStatus.CONFIRMED
            ? ('BOOKED' as const)
            : ('HELD' as const),
        booking_id: reserved.booking.id,
        expires_at:
          reserved.booking.status === BookingStatus.PENDING
            ? reserved.booking.expires_at
            : undefined,
      };
    });

    const payload = {
      screening_id: screening.id,
      movie_title: screening.movie.title,
      hall_name: screening.hall.name,
      ticket_price: screening.ticket_price,
      starts_at: screening.starts_at,
      total_seats: seats.length,
      available_count: seats.filter((s) => s.status === 'AVAILABLE').length,
      seats,
    };

    await this.redisService.setJson(
      cacheKey,
      payload,
      SCREENING_SEATS_TTL_SECONDS,
    );

    return payload;
  }

  async getStatsById(screeningId: number) {
    const screening = await this.findOne(screeningId);
    const bookings = await this.bookingRepository.find({
      where: {
        status: BookingStatus.CONFIRMED,
        screening: { id: screeningId },
      },
      relations: {
        booking_seats: true,
      },
    });
    const bookedSeatsCount = bookings.reduce(
      (acc, booking) => acc + booking.booking_seats.length,
      0,
    );
    const occupiedPercentage =
      screening.hall.capacity > 0
        ? (bookedSeatsCount / screening.hall.capacity) * 100
        : 0;
    const calculateRevenue = bookings.reduce((acc, booking) => {
      return acc + booking.total_amount;
    }, 0);

    return {
      totalRevenue: calculateRevenue,
      totalBookings: bookings.length,
      occupiedPercentage: occupiedPercentage,
      totalCapacity: screening.hall.capacity,
    };
  }
}
