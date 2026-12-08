var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from 'typeorm';
import { BookingEntity } from '../../bookings/entities/booking.entity.js';
export var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["INITIATED"] = "INITIATED";
    PaymentStatus["SUCCESS"] = "SUCCESS";
    PaymentStatus["FAILED"] = "FAILED";
})(PaymentStatus || (PaymentStatus = {}));
let PaymentEntity = class PaymentEntity {
    id;
    amount;
    authority;
    ref_id;
    status;
    created_at;
    booking;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], PaymentEntity.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], PaymentEntity.prototype, "amount", void 0);
__decorate([
    Column({ unique: true }),
    __metadata("design:type", String)
], PaymentEntity.prototype, "authority", void 0);
__decorate([
    Column({ nullable: true }),
    __metadata("design:type", String)
], PaymentEntity.prototype, "ref_id", void 0);
__decorate([
    Column({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.INITIATED,
    }),
    __metadata("design:type", String)
], PaymentEntity.prototype, "status", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], PaymentEntity.prototype, "created_at", void 0);
__decorate([
    ManyToOne(() => BookingEntity, (booking) => booking.payments),
    JoinColumn({ name: 'booking_id' }),
    __metadata("design:type", BookingEntity)
], PaymentEntity.prototype, "booking", void 0);
PaymentEntity = __decorate([
    Entity('payments')
], PaymentEntity);
export { PaymentEntity };
//# sourceMappingURL=payment.entity.js.map