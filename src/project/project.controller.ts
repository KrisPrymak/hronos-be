import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ProjectService } from './project.service';
import { Project } from './project.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../user/role.enum';

@ApiTags('projects')
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать новый проект (только для суперадминов)' })
  @ApiBody({
    description: 'Данные для создания проекта',
    schema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Редизайн сайта' },
        description: {
          type: 'string',
          example: 'Полная переработка дизайна корпоративного сайта',
        },
        startDate: { type: 'string', format: 'date-time', example: '2023-01-01T00:00:00Z' },
        endDate: { type: 'string', format: 'date-time', example: '2023-12-31T00:00:00Z' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Проект успешно создан' })
  async createProject(
    @Body() body: { name: string; description?: string; startDate?: string; endDate?: string },
  ): Promise<Project> {
    return this.projectService.createProject(
        body.name,
        body.description,
        body.startDate ? new Date(body.startDate) : undefined,
        body.endDate ? new Date(body.endDate) : undefined
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить все проекты. Доступно всем авторизованным пользователям.' })
  @ApiResponse({ status: 200, description: 'Список всех проектов' })
  async getAllProjects(): Promise<Project[]> {
    return this.projectService.getAllProjects();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить проект по ID. Доступно всем авторизованным пользователям.' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID проекта' })
  @ApiResponse({ status: 200, description: 'Проект найден' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async getProjectById(@Param('id') id: string): Promise<Project> {
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      throw new BadRequestException('ID проекта должен быть числом');
    }
    return this.projectService.getProjectById(projectId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить проект (только для суперадминов)' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID проекта' })
  @ApiBody({
    description: 'Данные для обновления проекта',
    schema: {
      type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', example: 'Обновленный проект' },
      description: { type: 'string', example: 'Обновленное описание' },
      startDate: { type: 'string', format: 'date-time', example: '2023-01-01T00:00:00Z' },
      endDate: { type: 'string', format: 'date-time', example: '2023-12-31T00:00:00Z' },
    },
    },
  })
  @ApiResponse({ status: 200, description: 'Проект успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async updateProject(
    @Param('id') id: string,
    @Body() body: { name: string; description?: string; startDate?: string; endDate?: string },
  ): Promise<Project> {
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      throw new BadRequestException('ID проекта должен быть числом');
    }
    return this.projectService.updateProject(
      projectId,
      body.name,
      body.description,
      body.startDate ? new Date(body.startDate) : undefined,
      body.endDate ? new Date(body.endDate) : undefined,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить проект (только для суперадминов)' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID проекта' })
  @ApiResponse({ status: 200, description: 'Проект успешно удален' })
  @ApiResponse({ status: 400, description: 'Невозможно удалить проект из-за связанных записей' })
  @ApiResponse({ status: 403, description: 'Недостаточно прав' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async deleteProject(@Param('id') id: string): Promise<void> {
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      throw new BadRequestException('ID проекта должен быть числом');
    }
    await this.projectService.deleteProject(projectId);
  }
}
