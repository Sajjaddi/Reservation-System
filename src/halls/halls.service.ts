import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { CreateHallDto } from './dto/create-hall.dto.js';
import { GenerateSeatsDto } from './dto/generate-seats.dto.js';
import { UpdateHallDto } from './dto/update-hall.dto.js';
import { HallEntity } from './entities/hall.entity.js';

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(HallEntity)
    private readonly hallRepository: Repository<HallEntity>,
    @InjectRepository(SeatEntity)
    private readonly seatRepository: Repository<SeatEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createHallDto: CreateHallDto): Promise<HallEntity> {
    const hall = this.hallRepository.create(createHallDto);
    return this.hallRepository.save(hall);
  }

  findAll(): Promise<HallEntity[]> {
    return this.hallRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<HallEntity> {
    const hall = await this.hallRepository.findOne({
      where: { id },
      relations: { seats: true },
    });
    if (!hall) {
      throw new NotFoundException(`Hall #${id} not found`);
    }
    return hall;
  }

  async update(id: number, updateHallDto: UpdateHallDto): Promise<HallEntity> {
    const hall = await this.findOne(id);
    Object.assign(hall, updateHallDto);
    return this.hallRepository.save(hall);
  }

  async remove(id: number) {
    const hall = await this.findOne(id);
    await this.hallRepository.remove(hall);
    return { deleted: true, id };
  }

  /**
   * Bulk-generates seats for a hall inside a transaction (idempotent for existing seats).
   */
  async generateSeats(hallId: number, dto: GenerateSeatsDto) {
    const hall = await this.hallRepository.findOne({ where: { id: hallId } });
    if (!hall) {
      throw new NotFoundException(`Hall #${hallId} not found`);
    }

    const totalRequested = dto.rows.length * dto.seats_per_row;
    if (totalRequested > hall.capacity) {
      throw new BadRequestException(
        `Requested ${totalRequested} seats exceeds hall capacity (${hall.capacity})`,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const existingSeats = await manager.find(SeatEntity, {
        where: { hall: { id: hallId } },
      });
      const existingKeys = new Set(
        existingSeats.map((s) => `${s.row_label}:${s.seat_number}`),
      );

      const toInsert: SeatEntity[] = [];
      for (const row of dto.rows) {
        const normalizedRow = row.trim().toUpperCase();
        for (let num = 1; num <= dto.seats_per_row; num++) {
          const key = `${normalizedRow}:${num}`;
          if (!existingKeys.has(key)) {
            toInsert.push(
              manager.create(SeatEntity, {
                row_label: normalizedRow,
                seat_number: num,
                hall,
              }),
            );
          }
        }
      }

      if (toInsert.length > 0) {
        await manager.save(SeatEntity, toInsert);
      }

      const seats = await this.seatRepository.find({
        where: { hall: { id: hallId } },
        order: { row_label: 'ASC', seat_number: 'ASC' },
      });

      return {
        hall_id: hallId,
        created_count: toInsert.length,
        total_seats: seats.length,
        seats,
      };
    });
  }
}
