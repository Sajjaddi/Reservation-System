import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HallEntity } from '../halls/entities/hall.entity.js';
import { CreateSeatDto } from './dto/create-seat.dto.js';
import { UpdateSeatDto } from './dto/update-seat.dto.js';
import { SeatEntity } from './entities/seat.entity.js';

@Injectable()
export class SeatsService {
  constructor(
    @InjectRepository(SeatEntity)
    private readonly seatRepository: Repository<SeatEntity>,
    @InjectRepository(HallEntity)
    private readonly hallRepository: Repository<HallEntity>,
  ) {}

  async create(createSeatDto: CreateSeatDto): Promise<SeatEntity> {
    const hall = await this.hallRepository.findOneBy({
      id: createSeatDto.hall_id,
    });
    if (!hall) {
      throw new NotFoundException(`Hall #${createSeatDto.hall_id} not found`);
    }

    const seat = this.seatRepository.create({
      row_label: createSeatDto.row_label.trim().toUpperCase(),
      seat_number: createSeatDto.seat_number,
      hall,
    });

    try {
      return await this.seatRepository.save(seat);
    } catch (error: unknown) {
      if ((error as { code?: string })?.code === '23505') {
        throw new ConflictException(
          `Seat ${seat.row_label}${seat.seat_number} already exists in hall #${hall.id}`,
        );
      }
      throw error;
    }
  }

  findAll(hallId?: number): Promise<SeatEntity[]> {
    return this.seatRepository.find({
      where: hallId ? { hall: { id: hallId } } : undefined,
      relations: { hall: true },
      order: { row_label: 'ASC', seat_number: 'ASC' },
    });
  }

  async findOne(id: number): Promise<SeatEntity> {
    const seat = await this.seatRepository.findOne({
      where: { id },
      relations: { hall: true },
    });
    if (!seat) {
      throw new NotFoundException(`Seat #${id} not found`);
    }
    return seat;
  }

  async update(id: number, updateSeatDto: UpdateSeatDto): Promise<SeatEntity> {
    const seat = await this.findOne(id);
    if (updateSeatDto.hall_id !== undefined) {
      const hall = await this.hallRepository.findOneBy({
        id: updateSeatDto.hall_id,
      });
      if (!hall) {
        throw new NotFoundException(`Hall #${updateSeatDto.hall_id} not found`);
      }
      seat.hall = hall;
    }
    if (updateSeatDto.row_label !== undefined) {
      seat.row_label = updateSeatDto.row_label.trim().toUpperCase();
    }
    if (updateSeatDto.seat_number !== undefined) {
      seat.seat_number = updateSeatDto.seat_number;
    }
    return this.seatRepository.save(seat);
  }

  async remove(id: number) {
    const seat = await this.findOne(id);
    await this.seatRepository.remove(seat);
    return { deleted: true, id };
  }
}
