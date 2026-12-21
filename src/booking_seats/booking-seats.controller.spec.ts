import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { BookingSeatsController } from './booking-seats.controller.js';
import { BookingSeatsService } from './booking-seats.service.js';

describe('BookingSeatsController', () => {
  let controller: BookingSeatsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingSeatsController],
      providers: [{ provide: BookingSeatsService, useValue: {} }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<BookingSeatsController>(BookingSeatsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
