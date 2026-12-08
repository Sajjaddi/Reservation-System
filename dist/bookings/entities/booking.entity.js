var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, } from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking-seat.entity.js';
import { PaymentEntity } from '../../payments/entities/payment.entity.js';
export var BookingStatus;
(function (BookingStatus) {
    BookingStatus["PENDING"] = "PENDING";
    BookingStatus["CONFIRMED"] = "CONFIRMED";
    BookingStatus["EXPIRED"] = "EXPIRED";
    BookingStatus["CANCELLED"] = "CANCELLED";
})(BookingStatus || (BookingStatus = {}));
let BookingEntity = class BookingEntity {
    id;
    status;
    total_amount;
    expires_at;
    created_at;
    user;
    screening;
    booking_seats;
    payments;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], BookingEntity.prototype, "id", void 0);
__decorate([
    Column({
        type: 'enum',
        enum: BookingStatus,
        default: BookingStatus.PENDING,
    }),
    __metadata("design:type", String)
], BookingEntity.prototype, "status", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BookingEntity.prototype, "total_amount", void 0);
__decorate([
    Column({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], BookingEntity.prototype, "expires_at", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], BookingEntity.prototype, "created_at", void 0);
__decorate([
    ManyToOne(() => UserEntity),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", UserEntity)
], BookingEntity.prototype, "user", void 0);
__decorate([
    ManyToOne(() => ScreeningEntity, (screening) => screening.booking),
    JoinColumn({ name: 'screening_id' }),
    __metadata("design:type", ScreeningEntity)
], BookingEntity.prototype, "screening", void 0);
__decorate([
    OneToMany(() => BookingSeatEntity, (bookingSeat) => bookingSeat.booking),
    __metadata("design:type", Array)
], BookingEntity.prototype, "booking_seats", void 0);
__decorate([
    OneToMany(() => PaymentEntity, (payment) => payment.booking),
    __metadata("design:type", Array)
], BookingEntity.prototype, "payments", void 0);
BookingEntity = __decorate([
    Entity('booking')
], BookingEntity);
export { BookingEntity };
//# sourceMappingURL=booking.entity.js.map