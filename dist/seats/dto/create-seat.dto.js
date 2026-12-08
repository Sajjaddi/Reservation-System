var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';
export class CreateSeatDto {
    row_label;
    seat_number;
    hall_id;
}
__decorate([
    IsNotEmpty(),
    Length(1, 2),
    IsString(),
    __metadata("design:type", String)
], CreateSeatDto.prototype, "row_label", void 0);
__decorate([
    IsInt(),
    Min(1, { message: 'حداقل ۱ شماره باید به این صندلی تعلق بگیرد' }),
    __metadata("design:type", Number)
], CreateSeatDto.prototype, "seat_number", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateSeatDto.prototype, "hall_id", void 0);
//# sourceMappingURL=create-seat.dto.js.map