var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
let SeatsService = class SeatsService {
    create(createSeatDto) {
        return 'This action adds a new seat';
    }
    findAll() {
        return `This action returns all seats`;
    }
    findOne(id) {
        return `This action returns a #${id} seat`;
    }
    update(id, updateSeatDto) {
        return `This action updates a #${id} seat`;
    }
    remove(id) {
        return `This action removes a #${id} seat`;
    }
};
SeatsService = __decorate([
    Injectable()
], SeatsService);
export { SeatsService };
//# sourceMappingURL=seats.service.js.map