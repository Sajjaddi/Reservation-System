import { Test, TestingModule } from '@nestjs/testing';
import { BookingSeatsController } from './booking-seats.controller.js';
import { BookingSeatsService } from './booking-seats.service.js';

describe('BookingSeatsController', () => {
  let controller: BookingSeatsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingSeatsController],
      providers: [BookingSeatsService],
    }).compile();

    controller = module.get<BookingSeatsController>(BookingSeatsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
