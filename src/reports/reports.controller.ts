import { BadRequestException, Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { UserService } from '../user/user.service';
import { ProjectService } from '../project/project.service';
import { FeedbackService } from '../feedback/feedback.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../user/role.enum';
import { toCsv } from './report-csv';
import { TimeEntryPeriodDto } from '../time-tracking/time-tracking.dto';
import { TimeTrackingService } from '../time-tracking/time-tracking.service';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly userService: UserService,
    private readonly projectService: ProjectService,
    private readonly feedbackService: FeedbackService,
    private readonly timeTrackingService: TimeTrackingService,
  ) {}

  @Get('users/csv')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Скачать отчет по всем сотрудникам (CSV) (только для админов)' })
  @ApiResponse({ status: 200, description: 'CSV файл с данными сотрудников' })
  async downloadUsersReport(@Res() res: Response) {
    const users = await this.userService.getUsersForReport();
    const csv = toCsv([
      ['ID', 'Имя', 'Email', 'Департамент'],
      ...users.map((user) => [
        user.id, user.name, user.email, user.department?.name ?? 'Не указан',
      ]),
    ]);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="users-report.csv"',
    );
    res.send(csv);
  }

  @Get('projects/csv')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Скачать отчет по всем проектам (CSV) (только для админов)' })
  @ApiResponse({ status: 200, description: 'CSV файл с данными проектов' })
  async downloadProjectsReport(@Res() res: Response) {
    const projects = await this.projectService.getAllProjects();

    const csv = toCsv([
      ['ID', 'Название', 'Описание'],
      ...projects.map((project) => [project.id, project.name, project.description ?? '']),
    ]);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="projects-report.csv"',
    );
    res.send(csv);
  }

  @Get('feedback/csv')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Скачать отчет по всем отзывам (CSV) (только для админов)' })
  @ApiResponse({ status: 200, description: 'CSV файл с данными отзывов' })
  async downloadFeedbackReport(@Res() res: Response) {
    const feedbacks = await this.feedbackService.getAllFeedbacks();

    const csv = toCsv([
      ['ID', 'Сотрудник', 'Рейтинг', 'Текст', 'Прочитан', 'Дата создания'],
      ...feedbacks.map((feedback) => [
        feedback.id,
        feedback.user?.name ?? 'Неизвестно',
        feedback.rating,
        feedback.text,
        feedback.isRead ? 'Да' : 'Нет',
        feedback.createdAt.toISOString().slice(0, 10),
      ]),
    ]);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="feedback-report.csv"',
    );
    res.send(csv);
  }

  @Get('users/json')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить отчет по всем сотрудникам (JSON) (только для админов)' })
  @ApiResponse({ status: 200, description: 'JSON с данными сотрудников' })
  async getUsersReportJson() {
    return this.userService.getUsersForReport();
  }

  @Get('projects/json')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить отчет по всем проектам (JSON) (только для админов)' })
  @ApiResponse({ status: 200, description: 'JSON с данными проектов' })
  async getProjectsReportJson() {
    return this.projectService.getAllProjects();
  }

  @Get('feedback/json')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить отчет по всем отзывам (JSON) (только для админов)' })
  @ApiResponse({ status: 200, description: 'JSON с данными отзывов' })
  async getFeedbackReportJson() {
    return this.feedbackService.getAllFeedbacks();
  }

  @Get('time-tracking/json')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Итоги часов по сотрудникам и проектам за период' })
  async getTimeReport(@Query() { from, to }: TimeEntryPeriodDto) {
    if (!from || !to || from > to) {
      throw new BadRequestException('Укажите корректные даты начала и окончания периода');
    }
    return this.timeTrackingService.getTimeReport(from, to);
  }

}
