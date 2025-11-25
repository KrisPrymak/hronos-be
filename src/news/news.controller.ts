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
import { NewsService } from './news.service';
import { News } from './news.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../user/role.enum';

@ApiTags('news')
@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать новую новость (только для админов)' })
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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить все новости. Доступно всем авторизованным пользователям.' })
  @ApiResponse({ status: 200, description: 'Список всех новостей' })
  async getAllNews(): Promise<News[]> {
    return this.newsService.getAllNews();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить новость по ID. Доступно всем авторизованным пользователям.' })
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить новость (только для админов)' })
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить новость (только для админов)' })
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
