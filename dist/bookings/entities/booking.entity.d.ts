import { UserEntity } from '../../users/entities/user.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking-seat.entity.js';
import { PaymentEntity } from '../../payments/entities/payment.entity.js';
export declare enum BookingStatus {
    PENDING = "PENDING",
    CONFIRMED = "CONFIRMED",
    EXPIRED = "EXPIRED",
    CANCELLED = "CANCELLED"
}
export declare class BookingEntity {
    id: number;
    status: BookingStatus;
    total_amount: number;
    expires_at: Date;
    created_at: Date;
    user: UserEntity;
    screening: ScreeningEntity;
    booking_seats: BookingSeatEntity[];
    payments: PaymentEntity[];
}
