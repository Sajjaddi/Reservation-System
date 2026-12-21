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
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserRole } from '../users/entities/user.entity.js';
import { InitiatePaymentDto } from './dto/initiate-payment.dto.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';
import { PaymentsService } from './payments.service.js';

interface AuthRequest {
  user: {
    sub: number;
    role: UserRole;
  };
}

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Initiate a simulated payment for a PENDING booking',
    description:
      'Step 1 of the payment flow. Locks the booking row, validates expiration, computes amount server-side, and returns a unique authority token.',
  })
  @ApiCreatedResponse({ description: 'Payment initiated; use authority with POST /payments/verify' })
  @ApiBadRequestResponse({ description: 'Booking is expired or not PENDING' })
  initiate(@Request() req: AuthRequest, @Body() dto: InitiatePaymentDto) {
    return this.paymentsService.initiate(req.user.sub, req.user.role, dto);
  }

  @Post('verify')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Verify a simulated payment (gateway callback simulation)',
    description:
      'Step 2 of the payment flow. Idempotent for already-SUCCESS payments. Set simulate_success=true to confirm the booking, or false to simulate a failed attempt and keep the booking PENDING for retry.',
  })
  @ApiOkResponse({ description: 'Payment verification result (SUCCESS, FAILED, or already_verified)' })
  @ApiBadRequestResponse({ description: 'Payment already failed or booking expired' })
  verify(@Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verify(dto);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List payments belonging to the authenticated user' })
  findMyPayments(@Request() req: AuthRequest) {
    return this.paymentsService.findMyPayments(req.user.sub);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all payments (Admin only)' })
  findAll() {
    return this.paymentsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment details (owner or Admin)' })
  @ApiNotFoundResponse({ description: 'Payment not found' })
  findOne(@Request() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.findOne(id, req.user.sub, req.user.role);
  }
}
