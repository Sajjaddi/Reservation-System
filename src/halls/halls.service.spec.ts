import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RedisService } from '../redis/redis.service.js';
import { SeatEntity } from '../seats/entities/seat.entity.js';
import { HallEntity } from './entities/hall.entity.js';
import { HallsService } from './halls.service.js';

describe('HallsService', () => {
  let service: HallsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HallsService,
        { provide: getRepositoryToken(HallEntity), useValue: { find: vi.fn(), findOne: vi.fn(), create: vi.fn(), save: vi.fn(), remove: vi.fn() } },
        { provide: getRepositoryToken(SeatEntity), useValue: { find: vi.fn() } },
        { provide: DataSource, useValue: { transaction: vi.fn() } },
        { provide: RedisService, useValue: { getJson: vi.fn().mockResolvedValue(null), setJson: vi.fn(), del: vi.fn() } },
      ],
    }).compile();

    service = module.get<HallsService>(HallsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
