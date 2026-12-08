import { SeatEntity } from '../../seats/entities/seat.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
export declare class HallEntity {
    id: number;
    name: string;
    capacity: number;
    seats: SeatEntity[];
    screening: ScreeningEntity[];
}
