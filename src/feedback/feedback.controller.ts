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
import { FeedbackService } from './feedback.service';
import { Feedback } from './feedback.entity';

@ApiTags('feedback')
@Controller('feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новый отзыв' })
  @ApiBody({
    description: 'Данные для создания отзыва',
    schema: {
      type: 'object',
      required: ['userId', 'rating', 'text'],
      properties: {
        userId: { type: 'number', example: 1 },
        rating: { type: 'number', minimum: 1, maximum: 5, example: 4 },
        text: { type: 'string', example: 'Отличная работа команды!' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Отзыв успешно создан' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async createFeedback(
    @Body() body: { userId: number; rating: number; text: string },
  ): Promise<Feedback> {
    return this.feedbackService.createFeedback(
      body.userId,
      body.rating,
      body.text,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Получить все отзывы' })
  @ApiResponse({ status: 200, description: 'Список всех отзывов' })
  async getAllFeedbacks(): Promise<Feedback[]> {
    return this.feedbackService.getAllFeedbacks();
  }

  @Get('unread')
  @ApiOperation({ summary: 'Получить непрочитанные отзывы' })
  @ApiResponse({ status: 200, description: 'Список непрочитанных отзывов' })
  async getUnreadFeedbacks(): Promise<Feedback[]> {
    return this.feedbackService.getUnreadFeedbacks();
  }

  @Get(':id')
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
