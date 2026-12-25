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
import { DepartmentService } from './department.service';
import { Department } from './department.entity';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../user/role.enum';

@ApiTags('departments')
@Controller('departments')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать новый департамент' })
  @ApiBody({
    description: 'Данные для создания департамента',
    schema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'IT Департамент' },
        description: {
          type: 'string',
          example: 'Отдел информационных технологий',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Департамент успешно создан' })
  async createDepartment(
    @Body() body: { name: string; description?: string },
  ): Promise<Department> {
    return this.departmentService.createDepartment(body.name, body.description);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все департаменты' })
  @ApiResponse({ status: 200, description: 'Список всех департаментов' })
  async getAllDepartments(): Promise<Department[]> {
    return this.departmentService.getAllDepartments();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить департамент по ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID департамента' })
  @ApiResponse({ status: 200, description: 'Департамент найден' })
  @ApiResponse({ status: 404, description: 'Департамент не найден' })
  async getDepartmentById(@Param('id') id: string): Promise<Department> {
    const departmentId = parseInt(id, 10);
    if (isNaN(departmentId)) {
      throw new BadRequestException('ID департамента должен быть числом');
    }
    return this.departmentService.getDepartmentById(departmentId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить департамент' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID департамента' })
  @ApiBody({
    description: 'Данные для обновления департамента',
    schema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', example: 'Обновленный IT Департамент' },
        description: {
          type: 'string',
          example: 'Обновленное описание департамента',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Департамент успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Департамент не найден' })
  async updateDepartment(
    @Param('id') id: string,
    @Body() body: { name: string; description?: string },
  ): Promise<Department> {
    const departmentId = parseInt(id, 10);
    if (isNaN(departmentId)) {
      throw new BadRequestException('ID департамента должен быть числом');
    }
    return this.departmentService.updateDepartment(
      departmentId,
      body.name,
      body.description,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить департамент' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID департамента' })
  @ApiResponse({ status: 200, description: 'Департамент успешно удален' })
  @ApiResponse({ status: 404, description: 'Департамент не найден' })
  async deleteDepartment(@Param('id') id: string): Promise<void> {
    const departmentId = parseInt(id, 10);
    if (isNaN(departmentId)) {
      throw new BadRequestException('ID департамента должен быть числом');
    }
    await this.departmentService.deleteDepartment(departmentId);
  }
}
