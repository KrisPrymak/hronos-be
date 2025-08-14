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
import { NewsService } from './news.service';
import { News } from './news.entity';

@ApiTags('news')
@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новую новость' })
  @ApiBody({
    description: 'Данные для создания новости',
    schema: {
      type: 'object',
      required: ['title', 'content'],
      properties: {
        title: { type: 'string', example: 'Важные обновления в компании' },
        content: {
          type: 'string',
          example: 'Подробная информация о новых изменениях...',
        },
        author: {
          type: 'string',
          example: 'Администратор',
          description: 'Автор новости (необязательно)',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Новость успешно создана' })
  async createNews(
    @Body()
    body: {
      title: string;
      content: string;
      author?: string;
    },
  ): Promise<News> {
    return this.newsService.createNews(body.title, body.content, body.author);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все новости' })
  @ApiResponse({ status: 200, description: 'Список всех новостей' })
  async getAllNews(): Promise<News[]> {
    return this.newsService.getAllNews();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить новость по ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID новости' })
  @ApiResponse({ status: 200, description: 'Новость найдена' })
  @ApiResponse({ status: 404, description: 'Новость не найдена' })
  async getNewsById(@Param('id') id: string): Promise<News> {
    const newsId = parseInt(id, 10);
    if (isNaN(newsId)) {
      throw new BadRequestException('ID новости должен быть числом');
    }
    return this.newsService.getNewsById(newsId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновить новость' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID новости' })
  @ApiBody({
    description: 'Данные для обновления новости',
    schema: {
      type: 'object',
      required: ['title', 'content'],
      properties: {
        title: { type: 'string', example: 'Обновленная новость' },
        content: { type: 'string', example: 'Обновленное содержание новости' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Новость успешно обновлена' })
  @ApiResponse({ status: 404, description: 'Новость не найдена' })
  async updateNews(
    @Param('id') id: string,
    @Body() body: { title: string; content: string },
  ): Promise<News> {
    const newsId = parseInt(id, 10);
    if (isNaN(newsId)) {
      throw new BadRequestException('ID новости должен быть числом');
    }
    return this.newsService.updateNews(newsId, {
      title: body.title,
      content: body.content,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить новость' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID новости' })
  @ApiResponse({ status: 200, description: 'Новость успешно удалена' })
  @ApiResponse({ status: 404, description: 'Новость не найдена' })
  async deleteNews(@Param('id') id: string): Promise<void> {
    const newsId = parseInt(id, 10);
    if (isNaN(newsId)) {
      throw new BadRequestException('ID новости должен быть числом');
    }
    await this.newsService.deleteNews(newsId);
  }
}
