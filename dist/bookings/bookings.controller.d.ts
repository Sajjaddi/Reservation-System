import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    create(createBookingDto: CreateBookingDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateBookingDto: UpdateBookingDto): string;
    remove(id: string): string;
}
