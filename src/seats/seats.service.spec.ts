import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HallEntity } from '../halls/entities/hall.entity.js';
import { SeatEntity } from './entities/seat.entity.js';
import { SeatsService } from './seats.service.js';

describe('SeatsService', () => {
  let service: SeatsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeatsService,
        { provide: getRepositoryToken(SeatEntity), useValue: { find: vi.fn(), findOne: vi.fn(), create: vi.fn(), save: vi.fn(), remove: vi.fn() } },
        { provide: getRepositoryToken(HallEntity), useValue: { findOneBy: vi.fn() } },
      ],
    }).compile();

    service = module.get<SeatsService>(SeatsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
