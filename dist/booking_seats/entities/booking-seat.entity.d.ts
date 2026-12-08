import { BookingEntity } from '../../bookings/entities/booking.entity.js';
import { SeatEntity } from '../../seats/entities/seat.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
export declare class BookingSeatEntity {
    id: number;
    price: number;
    created_at: Date;
    booking: BookingEntity;
    seat: SeatEntity;
    screening: ScreeningEntity;
}
