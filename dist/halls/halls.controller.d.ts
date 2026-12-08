import { HallsService } from './halls.service.js';
import { CreateHallDto } from './dto/create-hall.dto.js';
import { UpdateHallDto } from './dto/update-hall.dto.js';
export declare class HallsController {
    private readonly hallsService;
    constructor(hallsService: HallsService);
    create(createHallDto: CreateHallDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateHallDto: UpdateHallDto): string;
    remove(id: string): string;
}
