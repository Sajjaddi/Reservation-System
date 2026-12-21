import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserEntity, UserRole } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let mockUserRepo: {
    createQueryBuilder: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };
  let mockUsersService: { create: ReturnType<typeof vi.fn> };
  let mockJwtService: { signAsync: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockUserRepo = {
      createQueryBuilder: vi.fn(),
      findOne: vi.fn(),
    };
    mockUsersService = { create: vi.fn() };
    mockJwtService = { signAsync: vi.fn().mockResolvedValue('signed-jwt') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(UserEntity), useValue: mockUserRepo },
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('registers a user and returns an access_token', async () => {
    mockUsersService.create.mockResolvedValue({
      id: 1,
      username: 'ali_rezaei',
      phone_number: '09123456789',
      role: UserRole.USER,
    });

    const res = await service.register({
      username: 'ali_rezaei',
      phone_number: '09123456789',
      password: 'Password123!',
    });

    expect(res.access_token).toBe('signed-jwt');
    expect(res.user.username).toBe('ali_rezaei');
  });

  it('logs in with valid credentials', async () => {
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    mockUserRepo.createQueryBuilder.mockReturnValue({
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 1,
        username: 'ali_rezaei',
        phone_number: '09123456789',
        role: UserRole.USER,
        password: hashedPassword,
      }),
    });

    const res = await service.login({
      phone_number: '09123456789',
      password: 'Password123!',
    });

    expect(res.access_token).toBe('signed-jwt');
  });

  it('throws UnauthorizedException for wrong password', async () => {
    const hashedPassword = await bcrypt.hash('CorrectPass1!', 10);
    mockUserRepo.createQueryBuilder.mockReturnValue({
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 1,
        username: 'ali_rezaei',
        phone_number: '09123456789',
        role: UserRole.USER,
        password: hashedPassword,
      }),
    });

    await expect(
      service.login({
        phone_number: '09123456789',
        password: 'WrongPassword!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
