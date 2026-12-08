import { BookingEntity } from '../../bookings/entities/booking.entity.js';
export declare enum PaymentStatus {
    INITIATED = "INITIATED",
    SUCCESS = "SUCCESS",
    FAILED = "FAILED"
}
export declare class PaymentEntity {
    id: number;
    amount: number;
    authority: string;
    ref_id: string;
    status: PaymentStatus;
    created_at: Date;
    booking: BookingEntity;
}
