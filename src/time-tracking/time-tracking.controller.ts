import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { TimeTrackingService } from './time-tracking.service';
import { TimeTracking } from './time-tracking.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '../user/role.enum';

interface RequestWithUser extends Request {
  user: {
    userId: number;
    email: string;
    role: Role;
  };
}

@ApiTags('time-tracking')
@Controller('time-tracking')
export class TimeTrackingController {
  constructor(private readonly timeTrackingService: TimeTrackingService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Добавить запись времени. userId автоматически определяется из токена.' })
  @ApiBody({
    description: 'Данные для добавления записи времени',
    schema: {
      type: 'object',
      required: ['projectId', 'date', 'hours'],
      properties: {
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
    @Request() req: RequestWithUser,
    @Body()
    body: {
      projectId: number;
      date: string;
      hours: number;
    },
  ): Promise<TimeTracking> {
    const userId = req.user.userId;
    const date = new Date(body.date);
    return this.timeTrackingService.addTimeEntry(
      userId,
      body.projectId,
      date,
      body.hours,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить все записи времени. Доступно всем авторизованным пользователям.' })
  @ApiResponse({ status: 200, description: 'Список всех записей времени' })
  async getAllTimeEntries(): Promise<TimeTracking[]> {
    return this.timeTrackingService.getAllTimeEntries();
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить мои записи времени' })
  @ApiResponse({ status: 200, description: 'Мои записи времени' })
  @ApiQuery({ name: 'from', required: false, type: String, description: 'Дата начала (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: false, type: String, description: 'Дата окончания (YYYY-MM-DD)' })
  async getMyTimeEntries(
    @Request() req: RequestWithUser,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<TimeTracking[]> {
    return this.timeTrackingService.getTimeEntriesByUser(req.user.userId, from, to);
  }

  @Get('user/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить записи времени пользователя. Доступно всем авторизованным пользователям.' })
  @ApiParam({ name: 'userId', type: 'number', description: 'ID пользователя' })
  @ApiQuery({ name: 'from', required: false, type: String, description: 'Дата начала (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: false, type: String, description: 'Дата окончания (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: 'Записи времени пользователя' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async getTimeEntriesByUser(
    @Param('userId') userId: number,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<TimeTracking[]> {
    return this.timeTrackingService.getTimeEntriesByUser(userId, from, to);
  }

  @Get('project/:projectId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить записи времени по проекту. Доступно всем авторизованным пользователям.' })
  @ApiParam({ name: 'projectId', type: 'number', description: 'ID проекта' })
  @ApiResponse({ status: 200, description: 'Записи времени по проекту' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async getTimeEntriesByProject(
    @Param('projectId') projectId: number,
  ): Promise<TimeTracking[]> {
    return this.timeTrackingService.getTimeEntriesByProject(projectId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить запись времени. Доступно всем авторизованным пользователям.' })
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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить запись времени. Доступно всем авторизованным пользователям.' })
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
