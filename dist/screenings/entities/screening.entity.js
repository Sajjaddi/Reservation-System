var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, } from 'typeorm';
import { BookingEntity } from '../../bookings/entities/booking.entity.js';
import { MovieEntity } from '../../movies/entities/movie.entity.js';
import { HallEntity } from '../../halls/entities/hall.entity.js';
let ScreeningEntity = class ScreeningEntity {
    id;
    starts_at;
    ends_at;
    ticket_price;
    movie;
    hall;
    booking;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], ScreeningEntity.prototype, "id", void 0);
__decorate([
    Column({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], ScreeningEntity.prototype, "starts_at", void 0);
__decorate([
    Column({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], ScreeningEntity.prototype, "ends_at", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], ScreeningEntity.prototype, "ticket_price", void 0);
__decorate([
    ManyToOne(() => MovieEntity),
    JoinColumn({ name: 'movie_id' }),
    __metadata("design:type", MovieEntity)
], ScreeningEntity.prototype, "movie", void 0);
__decorate([
    ManyToOne(() => HallEntity, (hall) => hall.screening),
    JoinColumn({ name: 'hall_id' }),
    __metadata("design:type", HallEntity)
], ScreeningEntity.prototype, "hall", void 0);
__decorate([
    OneToMany(() => BookingEntity, (booking) => booking.screening),
    __metadata("design:type", Array)
], ScreeningEntity.prototype, "booking", void 0);
ScreeningEntity = __decorate([
    Entity('screenings')
], ScreeningEntity);
export { ScreeningEntity };
//# sourceMappingURL=screening.entity.js.map