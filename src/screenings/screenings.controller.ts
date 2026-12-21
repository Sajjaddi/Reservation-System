import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserRole } from '../users/entities/user.entity.js';
import { CreateScreeningDto } from './dto/create-screening.dto.js';
import { UpdateScreeningDto } from './dto/update-screening.dto.js';
import { ScreeningsService } from './screenings.service.js';

@ApiTags('Screenings')
@Controller('screenings')
export class ScreeningsController {
  constructor(private readonly screeningsService: ScreeningsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Schedule a new movie screening (Admin only)' })
  @ApiConflictResponse({
    description: 'Hall already has an overlapping screening',
  })
  create(@Body() createScreeningDto: CreateScreeningDto) {
    return this.screeningsService.create(createScreeningDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all screenings' })
  findAll() {
    return this.screeningsService.findAll();
  }

  @Get(':id/seats')
  @ApiOperation({
    summary: 'Get live seat availability map for a screening',
    description:
      'Releases any expired PENDING bookings for this screening before returning AVAILABLE, HELD, or BOOKED status per seat.',
  })
  getSeatAvailability(@Param('id', ParseIntPipe) id: number) {
    return this.screeningsService.getSeatAvailability(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Get(':id/stats')
  @ApiOperation({
    summary: 'Get live total revenue and occupancy percentage for a screening',
  })
  getStatsById(@Param('id', ParseIntPipe) id: number) {
    return this.screeningsService.getStatsById(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get screening details by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.screeningsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a screening (Admin only)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateScreeningDto: UpdateScreeningDto,
  ) {
    return this.screeningsService.update(id, updateScreeningDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a screening (Admin only)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.screeningsService.remove(id);
  }
}
