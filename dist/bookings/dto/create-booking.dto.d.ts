import { BookingStatus } from '../entities/booking.entity.js';
export declare class CreateBookingDto {
    status?: BookingStatus;
    total_amount: number;
    expires_at: string;
    user_id: number;
    screening_id: number;
}
