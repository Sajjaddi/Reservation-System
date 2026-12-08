var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, } from 'typeorm';
import { HallEntity } from '../../halls/entities/hall.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking-seat.entity.js';
let SeatEntity = class SeatEntity {
    id;
    row_label;
    seat_number;
    hall;
    booking_seats;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], SeatEntity.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], SeatEntity.prototype, "row_label", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], SeatEntity.prototype, "seat_number", void 0);
__decorate([
    ManyToOne(() => HallEntity, (hall) => hall.seats),
    JoinColumn({ name: 'hall_id' }),
    __metadata("design:type", HallEntity)
], SeatEntity.prototype, "hall", void 0);
__decorate([
    OneToMany(() => BookingSeatEntity, (bookingSeat) => bookingSeat.seat),
    JoinColumn({ name: 'seat_id' }),
    __metadata("design:type", Array)
], SeatEntity.prototype, "booking_seats", void 0);
SeatEntity = __decorate([
    Entity('seats'),
    Unique(['hall', 'row_label', 'seat_number'])
], SeatEntity);
export { SeatEntity };
//# sourceMappingURL=seat.entity.js.map