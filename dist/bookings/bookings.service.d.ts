import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
export declare class BookingsService {
    create(createBookingDto: CreateBookingDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateBookingDto: UpdateBookingDto): string;
    remove(id: number): string;
}
