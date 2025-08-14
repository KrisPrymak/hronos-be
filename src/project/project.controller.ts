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
import { ProjectService } from './project.service';
import { Project } from './project.entity';

@ApiTags('projects')
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новый проект' })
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
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Проект успешно создан' })
  async createProject(
    @Body() body: { name: string; description?: string },
  ): Promise<Project> {
    return this.projectService.createProject(body.name, body.description);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все проекты' })
  @ApiResponse({ status: 200, description: 'Список всех проектов' })
  async getAllProjects(): Promise<Project[]> {
    return this.projectService.getAllProjects();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить проект по ID' })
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
  @ApiOperation({ summary: 'Обновить проект' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID проекта' })
  @ApiBody({
    description: 'Данные для обновления проекта',
    schema: {
      type: 'object',
      required: ['name', 'description'],
      properties: {
        name: { type: 'string', example: 'Обновленный проект' },
        description: { type: 'string', example: 'Обновленное описание' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Проект успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async updateProject(
    @Param('id') id: string,
    @Body() body: { name: string; description: string },
  ): Promise<Project> {
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      throw new BadRequestException('ID проекта должен быть числом');
    }
    return this.projectService.updateProject(
      projectId,
      body.name,
      body.description,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить проект' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID проекта' })
  @ApiResponse({ status: 200, description: 'Проект успешно удален' })
  @ApiResponse({ status: 404, description: 'Проект не найден' })
  async deleteProject(@Param('id') id: string): Promise<void> {
    const projectId = parseInt(id, 10);
    if (isNaN(projectId)) {
      throw new BadRequestException('ID проекта должен быть числом');
    }
    await this.projectService.deleteProject(projectId);
  }
}
