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
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { HallsService } from './halls.service.js';
import { CreateHallDto } from './dto/create-hall.dto.js';
import { UpdateHallDto } from './dto/update-hall.dto.js';
let HallsController = class HallsController {
    hallsService;
    constructor(hallsService) {
        this.hallsService = hallsService;
    }
    create(createHallDto) {
        return this.hallsService.create(createHallDto);
    }
    findAll() {
        return this.hallsService.findAll();
    }
    findOne(id) {
        return this.hallsService.findOne(+id);
    }
    update(id, updateHallDto) {
        return this.hallsService.update(+id, updateHallDto);
    }
    remove(id) {
        return this.hallsService.remove(+id);
    }
};
__decorate([
    Post(),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateHallDto]),
    __metadata("design:returntype", void 0)
], HallsController.prototype, "create", null);
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HallsController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HallsController.prototype, "findOne", null);
__decorate([
    Patch(':id'),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateHallDto]),
    __metadata("design:returntype", void 0)
], HallsController.prototype, "update", null);
__decorate([
    Delete(':id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HallsController.prototype, "remove", null);
HallsController = __decorate([
    Controller('halls'),
    __metadata("design:paramtypes", [HallsService])
], HallsController);
export { HallsController };
//# sourceMappingURL=halls.controller.js.map