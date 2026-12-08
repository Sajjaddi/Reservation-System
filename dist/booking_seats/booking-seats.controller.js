var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Post, Body, Patch, Param, Delete, } from '@nestjs/common';
import { BookingSeatsService } from './booking-seats.service.js';
import { CreateBookingSeatDto } from './dto/create-booking-seat.dto.js';
import { UpdateBookingSeatDto } from './dto/update-booking-seat.dto.js';
let BookingSeatsController = class BookingSeatsController {
    bookingSeatsService;
    constructor(bookingSeatsService) {
        this.bookingSeatsService = bookingSeatsService;
    }
    create(createBookingSeatDto) {
        return this.bookingSeatsService.create(createBookingSeatDto);
    }
    findAll() {
        return this.bookingSeatsService.findAll();
    }
    findOne(id) {
        return this.bookingSeatsService.findOne(+id);
    }
    update(id, updateBookingSeatDto) {
        return this.bookingSeatsService.update(+id, updateBookingSeatDto);
    }
    remove(id) {
        return this.bookingSeatsService.remove(+id);
    }
};
__decorate([
    Post(),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateBookingSeatDto]),
    __metadata("design:returntype", void 0)
], BookingSeatsController.prototype, "create", null);
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BookingSeatsController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BookingSeatsController.prototype, "findOne", null);
__decorate([
    Patch(':id'),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateBookingSeatDto]),
    __metadata("design:returntype", void 0)
], BookingSeatsController.prototype, "update", null);
__decorate([
    Delete(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BookingSeatsController.prototype, "remove", null);
BookingSeatsController = __decorate([
    Controller('booking-seats'),
    __metadata("design:paramtypes", [BookingSeatsService])
], BookingSeatsController);
export { BookingSeatsController };
//# sourceMappingURL=booking-seats.controller.js.map