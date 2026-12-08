import { HallEntity } from '../../halls/entities/hall.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking-seat.entity.js';
export declare class SeatEntity {
    id: number;
    row_label: string;
    seat_number: number;
    hall: HallEntity;
    booking_seats: BookingSeatEntity[];
}
