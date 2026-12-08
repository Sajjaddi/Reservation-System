var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';
export class CreateMovieDto {
    title;
    duration_minutes;
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(200),
    __metadata("design:type", String)
], CreateMovieDto.prototype, "title", void 0);
__decorate([
    IsInt(),
    Min(1, { message: 'مدت زمان فیلم باید حداقل ۱ دقیقه باشد' }),
    __metadata("design:type", Number)
], CreateMovieDto.prototype, "duration_minutes", void 0);
//# sourceMappingURL=create-movie.dto.js.map