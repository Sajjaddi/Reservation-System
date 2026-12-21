import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserRole } from '../users/entities/user.entity.js';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

interface AuthRequest {
  user: {
    sub: number;
    role: UserRole;
  };
}

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Hold/reserve seats for a screening (creates PENDING booking, 10 req/min)',
    description:
      'Runs inside an ACID transaction. Calculates total_amount server-side and holds seats for BOOKING_HOLD_MINUTES. Returns 409 if any seat is already held or booked.',
  })
  @ApiCreatedResponse({ description: 'Booking created in PENDING state with seat hold' })
  @ApiConflictResponse({ description: 'One or more seats are already reserved' })
  @ApiBadRequestResponse({ description: 'Invalid seats or screening already started' })
  create(@Request() req: AuthRequest, @Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.create(req.user.sub, createBookingDto);
  }

  @Get('my')
  @ApiOperation({ summary: 'List bookings belonging to the authenticated user' })
  findMyBookings(@Request() req: AuthRequest) {
    return this.bookingsService.findMyBookings(req.user.sub);
  }

  @Post('release-expired')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Release all expired PENDING bookings and free their seats (Admin only)',
  })
  releaseExpired() {
    return this.bookingsService.releaseExpired();
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all bookings (Admin only)' })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking details (owner or Admin)' })
  @ApiNotFoundResponse({ description: 'Booking not found' })
  findOne(@Request() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id, req.user.sub, req.user.role);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a PENDING booking and release its seats' })
  @ApiBadRequestResponse({ description: 'Only PENDING bookings can be cancelled' })
  cancel(@Request() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.cancel(id, req.user.sub, req.user.role);
  }
}
