var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, } from 'typeorm';
import { BookingEntity } from '../../bookings/entities/booking.entity.js';
import { SeatEntity } from '../../seats/entities/seat.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
let BookingSeatEntity = class BookingSeatEntity {
    id;
    price;
    created_at;
    booking;
    seat;
    screening;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], BookingSeatEntity.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], BookingSeatEntity.prototype, "price", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], BookingSeatEntity.prototype, "created_at", void 0);
__decorate([
    ManyToOne(() => BookingEntity, (booking) => booking.booking_seats),
    JoinColumn({ name: 'booking_id' }),
    __metadata("design:type", BookingEntity)
], BookingSeatEntity.prototype, "booking", void 0);
__decorate([
    ManyToOne(() => SeatEntity, (seat) => seat.booking_seats),
    JoinColumn({ name: 'seat_id' }),
    __metadata("design:type", SeatEntity)
], BookingSeatEntity.prototype, "seat", void 0);
__decorate([
    ManyToOne(() => ScreeningEntity),
    JoinColumn({ name: 'screening_id' }),
    __metadata("design:type", ScreeningEntity)
], BookingSeatEntity.prototype, "screening", void 0);
BookingSeatEntity = __decorate([
    Entity('booking_seats'),
    Unique(['screening', 'seat'])
], BookingSeatEntity);
export { BookingSeatEntity };
//# sourceMappingURL=booking-seat.entity.js.map