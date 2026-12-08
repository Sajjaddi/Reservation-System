import { BookingEntity } from '../../bookings/entities/booking.entity.js';
export declare class UserEntity {
    id: number;
    username: string;
    password: string;
    phone_number: string;
    created_at: Date;
    updated_at: Date;
    booking: BookingEntity[];
}
