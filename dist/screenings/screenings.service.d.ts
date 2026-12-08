import { CreateScreeningDto } from './dto/create-screening.dto.js';
import { UpdateScreeningDto } from './dto/update-screening.dto.js';
export declare class ScreeningsService {
    create(createScreeningDto: CreateScreeningDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateScreeningDto: UpdateScreeningDto): string;
    remove(id: number): string;
}
