import { CreateBookingSeatDto } from './dto/create-booking-seat.dto.js';
import { UpdateBookingSeatDto } from './dto/update-booking-seat.dto.js';
export declare class BookingSeatsService {
    create(createBookingSeatDto: CreateBookingSeatDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateBookingSeatDto: UpdateBookingSeatDto): string;
    remove(id: number): string;
}
