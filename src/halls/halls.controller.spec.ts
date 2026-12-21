import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { HallsController } from './halls.controller.js';
import { HallsService } from './halls.service.js';

describe('HallsController', () => {
  let controller: HallsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HallsController],
      providers: [{ provide: HallsService, useValue: {} }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<HallsController>(HallsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
