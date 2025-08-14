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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiParam,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UserService } from './user.service';
import { User } from './user.entity';
import type { Express } from 'express';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiOperation({ summary: 'Создать пользователя' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Данные пользователя и файл аватара',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Иван Петрович Иванов' },
        email: { type: 'string', example: 'ivan.petrov@example.com' },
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
      departmentId: string;
      positionId: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const photoUrl = file ? `/uploads/avatars/${file.filename}` : undefined;
    return this.userService.createUser(
      body.name,
      body.email,
      parseInt(body.departmentId),
      parseInt(body.positionId),
      photoUrl,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Получить пользователей',
    description:
      'Если переданы page и limit - возвращает с пагинацией, иначе всех пользователей',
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
  @ApiOperation({ summary: 'Получить пользователя по ID' })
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
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Пользователь успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async updateUser(
    @Param('id') id: string,
    @Body()
    updateData: {
      name?: string;
      email?: string;
      departmentId?: number;
      positionId?: number;
    },
  ): Promise<User> {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      throw new BadRequestException('ID пользователя должен быть числом');
    }
    return this.userService.updateUser(userId, updateData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить пользователя' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь успешно удален' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async deleteUser(@Param('id') id: string): Promise<void> {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      throw new BadRequestException('ID пользователя должен быть числом');
    }
    await this.userService.deleteUser(userId);
  }
}
