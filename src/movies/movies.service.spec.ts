import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RedisService } from '../redis/redis.service.js';
import { MovieEntity } from './entities/movie.entity.js';
import { MoviesService } from './movies.service.js';

describe('MoviesService', () => {
  let service: MoviesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        { provide: getRepositoryToken(MovieEntity), useValue: { find: vi.fn(), findOneBy: vi.fn(), create: vi.fn(), save: vi.fn(), remove: vi.fn() } },
        { provide: RedisService, useValue: { getJson: vi.fn().mockResolvedValue(null), setJson: vi.fn(), del: vi.fn() } },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
