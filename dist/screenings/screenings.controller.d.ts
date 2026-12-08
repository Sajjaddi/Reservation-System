import { ScreeningsService } from './screenings.service.js';
import { CreateScreeningDto } from './dto/create-screening.dto.js';
import { UpdateScreeningDto } from './dto/update-screening.dto.js';
export declare class ScreeningsController {
    private readonly screeningsService;
    constructor(screeningsService: ScreeningsService);
    create(createScreeningDto: CreateScreeningDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateScreeningDto: UpdateScreeningDto): string;
    remove(id: string): string;
}
