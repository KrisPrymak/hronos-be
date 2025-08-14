import {
  Controller,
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
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { TimeTrackingService } from './time-tracking.service';
import { TimeTracking } from './time-tracking.entity';

@ApiTags('time-tracking')
@Controller('time-tracking')
export class TimeTrackingController {
  constructor(private readonly timeTrackingService: TimeTrackingService) {}

  @Post()
  @ApiOperation({ summary: 'Добавить запись времени' })
  @ApiBody({
    description: 'Данные для добавления записи времени',
    schema: {
      type: 'object',
      required: ['userId', 'projectId', 'date', 'hours'],
      properties: {
        userId: { type: 'number', example: 1 },
        projectId: { type: 'number', example: 1 },
        date: { type: 'string', format: 'date', example: '2025-01-08' },
        hours: { type: 'number', example: 8.5 },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Запись времени успешно добавлена' })
  @ApiResponse({
    status: 404,
    description: 'Пользователь или проект не найден',
  })
  async addTimeEntry(
    @Body()
    body: {
      userId: number;
      projectId: number;
      date: string;
      hours: number;
    },
  ): Promise<TimeTracking> {
    const date = new Date(body.date);
    return this.timeTrackingService.addTimeEntry(
      body.userId,
      body.projectId,
      date,
      body.hours,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Получить все записи времени' })
  @ApiResponse({ status: 200, description: 'Список всех записей времени' })
  async getAllTimeEntries(): Promise<TimeTracking[]> {
    return this.timeTrackingService.getAllTimeEntries();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Получить записи времени пользователя' })
  @ApiParam({ name: 'userId', type: 'number', description: 'ID пользователя' })
  @ApiResponse({ status: 200, description: 'Записи времени пользователя' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async getTimeEntriesByUser(
    @Param('userId') userId: number,
  ): Promise<TimeTracking[]> {
    return this.timeTrackingService.getTimeEntriesByUser(userId);
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: 'Получить записи времени по проекту' })
  @ApiParam({ name: 'projectId', type: 'number', description: 'ID проекта' })
  @ApiResponse({ status: 200, description: 'Записи времени по проекту' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async getTimeEntriesByProject(
    @Param('projectId') projectId: number,
  ): Promise<TimeTracking[]> {
    return this.timeTrackingService.getTimeEntriesByProject(projectId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновить запись времени' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID записи времени' })
  @ApiBody({
    description: 'Данные для обновления записи времени',
    schema: {
      type: 'object',
      required: ['hours'],
      properties: {
        hours: { type: 'number', example: 8.5 },
        date: { type: 'string', format: 'date', example: '2025-01-08' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Запись времени успешно обновлена' })
  @ApiResponse({ status: 404, description: 'Запись времени не найдена' })
  async updateTimeEntry(
    @Param('id') id: string,
    @Body() body: { hours: number; date?: string },
  ): Promise<TimeTracking> {
    const timeId = parseInt(id, 10);
    if (isNaN(timeId)) {
      throw new BadRequestException('ID записи времени должен быть числом');
    }
    const date = body.date ? new Date(body.date) : undefined;
    return this.timeTrackingService.updateTimeEntry(timeId, body.hours, date);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить запись времени' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID записи времени' })
  @ApiResponse({ status: 200, description: 'Запись времени успешно удалена' })
  @ApiResponse({ status: 404, description: 'Запись времени не найдена' })
  async deleteTimeEntry(@Param('id') id: string): Promise<void> {
    const timeId = parseInt(id, 10);
    if (isNaN(timeId)) {
      throw new BadRequestException('ID записи времени должен быть числом');
    }
    await this.timeTrackingService.deleteTimeEntry(timeId);
  }
}
