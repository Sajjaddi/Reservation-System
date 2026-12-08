import { BookingSeatsService } from './booking-seats.service.js';
import { CreateBookingSeatDto } from './dto/create-booking-seat.dto.js';
import { UpdateBookingSeatDto } from './dto/update-booking-seat.dto.js';
export declare class BookingSeatsController {
    private readonly bookingSeatsService;
    constructor(bookingSeatsService: BookingSeatsService);
    create(createBookingSeatDto: CreateBookingSeatDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateBookingSeatDto: UpdateBookingSeatDto): string;
    remove(id: string): string;
}
