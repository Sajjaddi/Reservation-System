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
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserRole } from '../users/entities/user.entity.js';
import { CreateHallDto } from './dto/create-hall.dto.js';
import { GenerateSeatsDto } from './dto/generate-seats.dto.js';
import { UpdateHallDto } from './dto/update-hall.dto.js';
import { HallsService } from './halls.service.js';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new cinema hall (Admin only)' })
  create(@Body() createHallDto: CreateHallDto) {
    return this.hallsService.create(createHallDto);
  }

  @Post(':id/seats/generate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Bulk-generate seats for a hall (Admin only)',
    description: 'Creates seats for each row and seat number inside a transaction, skipping any that already exist.',
  })
  generateSeats(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: GenerateSeatsDto,
  ) {
    return this.hallsService.generateSeats(id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all cinema halls' })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hall details with its seats' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hallsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a hall (Admin only)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateHallDto: UpdateHallDto,
  ) {
    return this.hallsService.update(id, updateHallDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a hall (Admin only)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.hallsService.remove(id);
  }
}
