import { BookingEntity } from '../../bookings/entities/booking.entity.js';
import { MovieEntity } from '../../movies/entities/movie.entity.js';
import { HallEntity } from '../../halls/entities/hall.entity.js';
export declare class ScreeningEntity {
    id: number;
    starts_at: Date;
    ends_at: Date;
    ticket_price: number;
    movie: MovieEntity;
    hall: HallEntity;
    booking: BookingEntity[];
}
