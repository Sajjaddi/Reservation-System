var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, Min, } from 'class-validator';
import { BookingStatus } from '../entities/booking.entity.js';
export class CreateBookingDto {
    status;
    total_amount;
    expires_at;
    user_id;
    screening_id;
}
__decorate([
    IsOptional(),
    IsEnum(BookingStatus),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "status", void 0);
__decorate([
    IsNumber(),
    Min(0),
    __metadata("design:type", Number)
], CreateBookingDto.prototype, "total_amount", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "expires_at", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBookingDto.prototype, "user_id", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBookingDto.prototype, "screening_id", void 0);
//# sourceMappingURL=create-booking.dto.js.map