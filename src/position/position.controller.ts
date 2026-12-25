import {
  Controller,
  UseGuards,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { PositionService } from './position.service';
import { Position } from './position.entity';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../user/role.enum';

@ApiTags('positions')
@Controller('positions')
export class PositionController {
  constructor(private readonly positionService: PositionService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать новую должность' })
  @ApiBody({
    description: 'Данные для создания должности',
    schema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Frontend Developer' },
        description: {
          type: 'string',
          example: 'Разработчик пользовательских интерфейсов',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Должность успешно создана' })
  async createPosition(
    @Body() body: { name: string; description?: string },
  ): Promise<Position> {
    return this.positionService.createPosition(body.name, body.description);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все должности' })
  @ApiResponse({ status: 200, description: 'Список всех должностей' })
  async getAllPositions(): Promise<Position[]> {
    return this.positionService.getAllPositions();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить должность по ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID должности' })
  @ApiResponse({ status: 200, description: 'Должность найдена' })
  @ApiResponse({ status: 404, description: 'Должность не найдена' })
  async getPositionById(@Param('id') id: string): Promise<Position> {
    const positionId = parseInt(id, 10);
    if (isNaN(positionId)) {
      throw new BadRequestException('ID должности должен быть числом');
    }
    return this.positionService.getPositionById(positionId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить должность' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID должности' })
  @ApiBody({
    description: 'Данные для обновления должности',
    schema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Senior Frontend Developer' },
        description: {
          type: 'string',
          example: 'Старший разработчик пользовательских интерфейсов',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Должность успешно обновлена' })
  @ApiResponse({ status: 404, description: 'Должность не найдена' })
  async updatePosition(
    @Param('id') id: string,
    @Body() body: { name: string; description?: string },
  ): Promise<Position> {
    const positionId = parseInt(id, 10);
    if (isNaN(positionId)) {
      throw new BadRequestException('ID должности должен быть числом');
    }
    return this.positionService.updatePosition(
      positionId,
      body.name,
      body.description,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить должность' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID должности' })
  @ApiResponse({ status: 200, description: 'Должность успешно удалена' })
  @ApiResponse({ status: 404, description: 'Должность не найдена' })
  async deletePosition(@Param('id') id: string): Promise<void> {
    const positionId = parseInt(id, 10);
    if (isNaN(positionId)) {
      throw new BadRequestException('ID должности должен быть числом');
    }
    await this.positionService.deletePosition(positionId);
  }
}
