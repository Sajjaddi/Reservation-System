import { CreateHallDto } from './dto/create-hall.dto.js';
import { UpdateHallDto } from './dto/update-hall.dto.js';
export declare class HallsService {
    create(createHallDto: CreateHallDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateHallDto: UpdateHallDto): string;
    remove(id: number): string;
}
