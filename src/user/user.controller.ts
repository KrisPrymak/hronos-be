import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Query,
  Param,
  NotFoundException,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Req,
  ForbiddenException,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiParam,
  ApiConsumes,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UserService } from './user.service';
import { User } from './user.entity';
import type { Express } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from './role.enum';

import { UpdateUserRoleDto } from './update-user-role.dto';

type UserRequest = { user: { userId: number; role: Role } };

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Put(':id/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить роль пользователя (только для супер-администраторов)' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID пользователя' })
  @ApiBody({ type: UpdateUserRoleDto })
  @ApiResponse({
    status: 200,
    description: 'Роль пользователя успешно обновлена',
  })
  @ApiResponse({ status: 403, description: 'Недостаточно прав' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async updateUserRole(
    @Param('id', ParseIntPipe) userId: number,
    @Req() { user }: UserRequest,
    @Body() body: UpdateUserRoleDto,
  ): Promise<User> {
    if (user.userId === userId && body.role !== user.role) {
      throw new ForbiddenException('Нельзя изменить собственную роль');
    }
    return this.userService.updateRole(userId, body.role);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать пользователя (только для суперадминов)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Данные пользователя и файл аватара',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Иван Петрович Иванов' },
        email: { type: 'string', example: 'ivan.petrov@example.com' },
        password: { type: 'string', example: 'securePassword123' },
        departmentId: { type: 'string', example: '1' },
        positionId: { type: 'string', example: '1' },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['name', 'email', 'departmentId', 'positionId'],
    },
  })
  @ApiResponse({ status: 201, description: 'Пользователь успешно создан' })
  @ApiResponse({ status: 400, description: 'Неверный формат файла или данные' })
  @ApiResponse({ status: 404, description: 'Департамент не найден' })
  @ApiResponse({
    status: 409,
    description: 'Пользователь с таким email уже существует',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/avatars',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `avatar-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
          return cb(null, false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async createUser(
    @Body()
    body: {
      name: string;
      email: string;
      password?: string;
      departmentId: string;
      positionId: string;
      role?: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const photoUrl = file ? `/uploads/avatars/${file.filename}` : undefined;
    const role = body.role
      ? Role[body.role.toUpperCase() as keyof typeof Role] || Role.USER
      : undefined;
    return this.userService.createUser(
      body.name,
      body.email,
      parseInt(body.departmentId),
      parseInt(body.positionId),
      body.password,
      photoUrl,
      role,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Получить пользователей',
    description:
      'Если переданы page и limit - возвращает с пагинацией, иначе всех пользователей. Доступно всем авторизованным пользователям.',
  })
  @ApiQuery({
    name: 'page',
    type: 'number',
    description: 'Номер страницы для пагинации',
    required: false,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    type: 'number',
    description: 'Количество пользователей на странице',
    required: false,
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Список пользователей (с пагинацией или полный)',
  })
  async getUsers(@Query('page') page?: string, @Query('limit') limit?: string) {
    // Если переданы параметры пагинации - используем пагинацию
    if (page && limit) {
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);

      if (isNaN(pageNum) || isNaN(limitNum)) {
        throw new NotFoundException('page и limit должны быть числами');
      }

      return this.userService.getUsersPaginated(pageNum, limitNum);
    }

    // Иначе возвращаем всех пользователей
    return this.userService.getAllUsers();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Получить пользователя по ID. Доступно всем авторизованным пользователям.',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'ID пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь найден' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async getUserById(@Param('id') id: string): Promise<User> {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      throw new BadRequestException('ID пользователя должен быть числом');
    }
    return this.userService.getUserById(userId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить данные пользователя' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID пользователя' })
  @ApiBody({
    description: 'Данные для обновления пользователя',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Иван Петров' },
        email: { type: 'string', example: 'ivan.petrov@example.com' },
        departmentId: { type: 'number', example: 2 },
        positionId: { type: 'number', example: 1 },
        role: {
          type: 'string',
          enum: ['user', 'admin', 'super_admin'],
          example: 'user',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Пользователь успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async updateUser(
    @Param('id', ParseIntPipe) userId: number,
    @Req() { user }: UserRequest,
    @Body()
    data: {
      name?: string;
      email?: string;
      departmentId?: number;
      positionId?: number;
      role?: Role;
    },
  ): Promise<User> {
    if (user.role !== Role.SUPER_ADMIN) {
      if (user.userId !== userId || data.role !== undefined) {
        throw new ForbiddenException('Недостаточно прав для изменения пользователя');
      }
      return this.userService.updateUser(userId, {
        name: data.name,
        email: data.email,
      });
    }

    if (data.role !== undefined && !Object.values(Role).includes(data.role)) {
      throw new BadRequestException('Недопустимая роль');
    }
    if (data.role !== undefined && user.userId === userId && data.role !== user.role) {
      throw new ForbiddenException('Нельзя изменить собственную роль');
    }

    return this.userService.updateUser(userId, {
      name: data.name,
      email: data.email,
      departmentId: data.departmentId,
      positionId: data.positionId,
      role: data.role,
    });
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить пользователя (только для админов)' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь успешно удален' })
  @ApiResponse({ status: 403, description: 'Недостаточно прав' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async deleteUser(
    @Param('id', ParseIntPipe) userId: number,
    @Req() { user }: UserRequest,
  ): Promise<void> {
    if (user.userId === userId) {
      throw new ForbiddenException('Нельзя удалить собственную учетную запись');
    }

    const target = await this.userService.getUserById(userId);
    if (user.role === Role.ADMIN && target.role !== Role.USER) {
      throw new ForbiddenException('Администратор может удалять только сотрудников');
    }

    await this.userService.deleteUser(userId);
  }
}
