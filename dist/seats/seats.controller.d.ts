import { SeatsService } from './seats.service.js';
import { CreateSeatDto } from './dto/create-seat.dto.js';
import { UpdateSeatDto } from './dto/update-seat.dto.js';
export declare class SeatsController {
    private readonly seatsService;
    constructor(seatsService: SeatsService);
    create(createSeatDto: CreateSeatDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateSeatDto: UpdateSeatDto): string;
    remove(id: string): string;
}
