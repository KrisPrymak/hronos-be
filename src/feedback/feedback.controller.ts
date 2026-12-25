import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  BadRequestException,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
  ApiExtraModels,
} from '@nestjs/swagger';
import { FeedbackService } from './feedback.service';
import { Feedback } from './feedback.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateFeedbackDto } from './create-feedback.dto';

import { Role } from '../user/role.enum';

interface RequestWithUser extends Request {
  user: {
    userId: number;
    email: string;
    role: Role;
  };
  headers: Request['headers'] & {
    authorization?: string;
  };
}

@ApiTags('feedback')
@Controller('feedback')
@ApiExtraModels(CreateFeedbackDto)
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Создать новый отзыв',
    description:
      'Создает новый отзыв. userId автоматически определяется из JWT токена, передавать его не нужно.',
  })
  @ApiBody({
    type: CreateFeedbackDto,
    description:
      'Данные для создания отзыва. userId не требуется - определяется из токена авторизации.',
  })
  @ApiResponse({
    status: 201,
    description: 'Отзыв успешно создан',
    type: Feedback,
  })
  @ApiResponse({ status: 401, description: 'Не авторизован' })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async createFeedback(
    @Request() req: RequestWithUser,
    @Body() createFeedbackDto: CreateFeedbackDto,
  ): Promise<Feedback> {
    // Подробное логирование для отладки
    console.log('=== FEEDBACK REQUEST ===');
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Authorization header:', req.headers.authorization);
    console.log('User from token:', req.user);
    console.log('User userId:', req.user?.userId);
    console.log('Body:', createFeedbackDto);
    console.log('========================');

    // Проверка наличия пользователя
    if (!req.user) {
      console.error('ERROR: req.user is undefined!');
      throw new BadRequestException('Пользователь не найден в токене');
    }

    if (!req.user.userId) {
      console.error('ERROR: req.user.userId is undefined!');
      console.error('req.user:', JSON.stringify(req.user, null, 2));
      throw new BadRequestException('userId не найден в токене');
    }

    const userId = req.user.userId;
    console.log('Using userId:', userId);

    return this.feedbackService.createFeedback(
      userId,
      createFeedbackDto.rating,
      createFeedbackDto.text,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить все отзывы' })
  @ApiResponse({ status: 200, description: 'Список всех отзывов' })
  async getAllFeedbacks(): Promise<Feedback[]> {
    return this.feedbackService.getAllFeedbacks();
  }

  @Get('unread')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить непрочитанные отзывы' })
  @ApiResponse({ status: 200, description: 'Список непрочитанных отзывов' })
  async getUnreadFeedbacks(): Promise<Feedback[]> {
    return this.feedbackService.getUnreadFeedbacks();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить отзыв по ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID отзыва' })
  @ApiResponse({ status: 200, description: 'Отзыв найден' })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  async getFeedbackById(@Param('id') id: string): Promise<Feedback> {
    const feedbackId = parseInt(id, 10);
    if (isNaN(feedbackId)) {
      throw new BadRequestException('ID отзыва должен быть числом');
    }
    return this.feedbackService.getFeedbackById(feedbackId);
  }

  @Put(':id/read')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Отметить отзыв как прочитанный' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID отзыва' })
  @ApiResponse({ status: 200, description: 'Отзыв отмечен как прочитанный' })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  async markAsRead(@Param('id') id: string): Promise<Feedback> {
    const feedbackId = parseInt(id, 10);
    if (isNaN(feedbackId)) {
      throw new BadRequestException('ID отзыва должен быть числом');
    }
    return this.feedbackService.markAsRead(feedbackId);
  }

  @Put(':id/unread')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Отметить отзыв как непрочитанный' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID отзыва' })
  @ApiResponse({ status: 200, description: 'Отзыв отмечен как непрочитанный' })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  async markAsUnread(@Param('id') id: string): Promise<Feedback> {
    const feedbackId = parseInt(id, 10);
    if (isNaN(feedbackId)) {
      throw new BadRequestException('ID отзыва должен быть числом');
    }
    return this.feedbackService.markAsUnread(feedbackId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить отзыв' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID отзыва' })
  @ApiResponse({ status: 200, description: 'Отзыв успешно удален' })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  async deleteFeedback(@Param('id') id: string): Promise<void> {
    const feedbackId = parseInt(id, 10);
    if (isNaN(feedbackId)) {
      throw new BadRequestException('ID отзыва должен быть числом');
    }
    await this.feedbackService.deleteFeedback(feedbackId);
  }
}
