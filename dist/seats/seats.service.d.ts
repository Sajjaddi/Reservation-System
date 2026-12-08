import { CreateSeatDto } from './dto/create-seat.dto.js';
import { UpdateSeatDto } from './dto/update-seat.dto.js';
export declare class SeatsService {
    create(createSeatDto: CreateSeatDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateSeatDto: UpdateSeatDto): string;
    remove(id: number): string;
}
