import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { News } from './news.entity';
import { Repository } from 'typeorm';
import { UserService } from '../user/user.service';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private newsRepository: Repository<News>,
    private userService: UserService,
  ) {}

  async createNews(
    title: string,
    content: string,
    author?: string,
  ): Promise<News> {
    const news = this.newsRepository.create({
      title,
      content,
      author: author || 'Система',
    });
    return this.newsRepository.save(news);
  }

  async getAllNews(): Promise<News[]> {
    return this.newsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async getNewsById(id: number): Promise<News> {
    const news = await this.newsRepository.findOne({
      where: { id },
    });

    if (!news) {
      throw new NotFoundException(`Новость с ID ${id} не найдена`);
    }

    return news;
  }

  async updateNews(
    id: number,
    updateData: {
      title?: string;
      content?: string;
    },
  ): Promise<News> {
    const news = await this.getNewsById(id);

    if (updateData.title) news.title = updateData.title;
    if (updateData.content) news.content = updateData.content;

    return this.newsRepository.save(news);
  }

  async deleteNews(id: number): Promise<void> {
    const news = await this.getNewsById(id);
    await this.newsRepository.remove(news);
  }
}
