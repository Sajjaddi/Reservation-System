import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserRole } from '../users/entities/user.entity.js';
import { BookingSeatsService } from './booking-seats.service.js';

@ApiTags('Booking Seats')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('booking-seats')
export class BookingSeatsController {
  constructor(private readonly bookingSeatsService: BookingSeatsService) {}

  @Get()
  @ApiOperation({
    summary: 'Inspect active booking-seat lock records (Admin only)',
    description:
      'These rows enforce UNIQUE(screening_id, seat_id) to guarantee zero double-booking. Created via POST /bookings.',
  })
  @ApiQuery({ name: 'screening_id', required: false, type: Number })
  findAll(
    @Query('screening_id', new ParseIntPipe({ optional: true }))
    screeningId?: number,
  ) {
    return this.bookingSeatsService.findAll(screeningId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a booking-seat record by ID (Admin only)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingSeatsService.findOne(id);
  }
}
