import { PaymentStatus } from '../entities/payment.entity.js';
export declare class CreatePaymentDto {
    amount: number;
    authority: string;
    ref_id?: string;
    status?: PaymentStatus;
    booking_id: number;
}
