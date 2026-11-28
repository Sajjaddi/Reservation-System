import { Module } from '@nestjs/common';
import { HallsService } from './halls.service.js';
import { HallsController } from './halls.controller.js';

@Module({
  controllers: [HallsController],
  providers: [HallsService],
})
export class HallsModule {}
