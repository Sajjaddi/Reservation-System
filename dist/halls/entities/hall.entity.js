var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { SeatEntity } from '../../seats/entities/seat.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
let HallEntity = class HallEntity {
    id;
    name;
    capacity;
    seats;
    screening;
};
__decorate([
    PrimaryGeneratedColumn(),
    __metadata("design:type", Number)
], HallEntity.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], HallEntity.prototype, "name", void 0);
__decorate([
    Column(),
    __metadata("design:type", Number)
], HallEntity.prototype, "capacity", void 0);
__decorate([
    OneToMany(() => SeatEntity, (seatEntity) => seatEntity.hall),
    __metadata("design:type", Array)
], HallEntity.prototype, "seats", void 0);
__decorate([
    OneToMany(() => ScreeningEntity, (screeningEntity) => screeningEntity.hall),
    __metadata("design:type", Array)
], HallEntity.prototype, "screening", void 0);
HallEntity = __decorate([
    Entity('halls')
], HallEntity);
export { HallEntity };
//# sourceMappingURL=hall.entity.js.map