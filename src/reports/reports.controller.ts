import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Response } from 'express';
import { UserService } from '../user/user.service';
import { ProjectService } from '../project/project.service';
import { FeedbackService } from '../feedback/feedback.service';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly userService: UserService,
    private readonly projectService: ProjectService,
    private readonly feedbackService: FeedbackService,
  ) {}

  @Get('users/csv')
  @ApiOperation({ summary: 'Скачать отчет по всем сотрудникам (CSV)' })
  @ApiResponse({ status: 200, description: 'CSV файл с данными сотрудников' })
  async downloadUsersReport(@Res() res: Response) {
    const users = await this.userService.getAllUsers();

    // Создаем CSV контент
    const csvHeader = 'ID,Имя,Email,Департамент\n';
    const csvData = users
      .map(
        (user) =>
          `${user.id},"${user.name}","${user.email}","${user.department?.name || 'Не указан'}"`,
      )
      .join('\n');

    const csv = csvHeader + csvData;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="users-report.csv"',
    );
    res.send(csv);
  }

  @Get('projects/csv')
  @ApiOperation({ summary: 'Скачать отчет по всем проектам (CSV)' })
  @ApiResponse({ status: 200, description: 'CSV файл с данными проектов' })
  async downloadProjectsReport(@Res() res: Response) {
    const projects = await this.projectService.getAllProjects();

    const csvHeader = 'ID,Название,Описание\n';
    const csvData = projects
      .map(
        (project) =>
          `${project.id},"${project.name}","${project.description || ''}"`,
      )
      .join('\n');

    const csv = csvHeader + csvData;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="projects-report.csv"',
    );
    res.send(csv);
  }

  @Get('feedback/csv')
  @ApiOperation({ summary: 'Скачать отчет по всем отзывам (CSV)' })
  @ApiResponse({ status: 200, description: 'CSV файл с данными отзывов' })
  async downloadFeedbackReport(@Res() res: Response) {
    const feedbacks = await this.feedbackService.getAllFeedbacks();

    const csvHeader = 'ID,Сотрудник,Рейтинг,Текст,Прочитан,Дата создания\n';
    const csvData = feedbacks
      .map(
        (feedback) =>
          `${feedback.id},"${feedback.user?.name || 'Неизвестно'}",${feedback.rating},"${feedback.text.replace(/"/g, '""')}","${feedback.isRead ? 'Да' : 'Нет'}","${feedback.createdAt.toISOString().split('T')[0]}"`,
      )
      .join('\n');

    const csv = csvHeader + csvData;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="feedback-report.csv"',
    );
    res.send(csv);
  }

  @Get('users/json')
  @ApiOperation({ summary: 'Получить отчет по всем сотрудникам (JSON)' })
  @ApiResponse({ status: 200, description: 'JSON с данными сотрудников' })
  async getUsersReportJson() {
    return this.userService.getAllUsers();
  }

  @Get('projects/json')
  @ApiOperation({ summary: 'Получить отчет по всем проектам (JSON)' })
  @ApiResponse({ status: 200, description: 'JSON с данными проектов' })
  async getProjectsReportJson() {
    return this.projectService.getAllProjects();
  }

  @Get('feedback/json')
  @ApiOperation({ summary: 'Получить отчет по всем отзывам (JSON)' })
  @ApiResponse({ status: 200, description: 'JSON с данными отзывов' })
  async getFeedbackReportJson() {
    return this.feedbackService.getAllFeedbacks();
  }
}
