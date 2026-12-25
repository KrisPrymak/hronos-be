import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Query,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Req,
  ForbiddenException,
  ParseIntPipe,
  ParseUUIDPipe,
  StreamableFile,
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
import { UserService } from './user.service';
import { User } from './user.entity';
import { toPublicUser } from './public-user';
import type { Express } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from './role.enum';

import { readAvatar, avatarUploadOptions } from '../upload/avatar-file';
import { UpdateUserDto } from './update-user.dto';
import { CreateEmployeeDto } from './create-employee.dto';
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
  ) {
    if (user.userId === userId && body.role !== user.role) {
      throw new ForbiddenException('Нельзя изменить собственную роль');
    }
    return toPublicUser(await this.userService.updateRole(userId, body.role));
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
      required: ['name', 'email', 'password', 'departmentId', 'positionId'],
    },
  })
  @ApiResponse({ status: 201, description: 'Пользователь успешно создан' })
  @ApiResponse({ status: 400, description: 'Неверный формат файла или данные' })
  @ApiResponse({ status: 404, description: 'Департамент не найден' })
  @ApiResponse({
    status: 409,
    description: 'Пользователь с таким email уже существует',
  })
  @UseInterceptors(FileInterceptor('file', avatarUploadOptions))
  async createUser(
    @Body() body: CreateEmployeeDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const user = await this.userService.createUser(
      body.name,
      body.email,
      Number(body.departmentId),
      Number(body.positionId),
      body.password,
      readAvatar(file),
      body.role,
    );
    return toPublicUser(user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Получить пользователей',
    description:
      'При передаче page или limit возвращает страницу, иначе полный список. Доступно всем авторизованным пользователям.',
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
    if (page === undefined && limit === undefined) {
      return this.userService.getAllUsers();
    }

    const pageNum = Number(page ?? '1');
    const limitNum = Number(limit ?? '10');
    if (
      !Number.isSafeInteger(pageNum) || pageNum < 1 ||
      !Number.isSafeInteger(limitNum) || limitNum < 1 || limitNum > 100 ||
      !Number.isSafeInteger((pageNum - 1) * limitNum)
    ) {
      throw new BadRequestException('page и limit должны быть положительными целыми числами, limit не больше 100');
    }

    return this.userService.getUsersPaginated(pageNum, limitNum);
  }

  @Get('avatars/:key')
  async getAvatar(@Param('key', ParseUUIDPipe) key: string): Promise<StreamableFile> {
    const avatar = await this.userService.getAvatar(key);
    return new StreamableFile(avatar.bytes, { type: avatar.mime });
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
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('file', avatarUploadOptions))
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
    @Body() data: UpdateUserDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (user.role !== Role.SUPER_ADMIN) {
      if (user.userId !== userId || data.role !== undefined) {
        throw new ForbiddenException('Недостаточно прав для изменения пользователя');
      }
      const saved = await this.userService.updateUser(userId, {
        name: data.name,
        email: data.email,
        avatar: readAvatar(file),
      });
      return toPublicUser(saved);
    }

    if (data.role !== undefined && user.userId === userId && data.role !== user.role) {
      throw new ForbiddenException('Нельзя изменить собственную роль');
    }

    const saved = await this.userService.updateUser(userId, {
      name: data.name,
      email: data.email,
      departmentId: data.departmentId ? Number(data.departmentId) : undefined,
      positionId: data.positionId ? Number(data.positionId) : undefined,
      role: data.role,
      avatar: readAvatar(file),
    });
    return toPublicUser(saved);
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
