import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Feedback } from './feedback.entity';
import { Repository } from 'typeorm';
import { UserService } from '../user/user.service';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectRepository(Feedback)
    private feedbackRepository: Repository<Feedback>,
    private userService: UserService,
  ) {}

  async createFeedback(
    userId: number,
    rating: number,
    text: string,
  ): Promise<Feedback> {
    // Проверяем существование пользователя
    await this.userService.getUserById(userId);

    const feedback = this.feedbackRepository.create({
      userId,
      rating,
      text,
    });

    return this.feedbackRepository.save(feedback);
  }

  async getAllFeedbacks(): Promise<Feedback[]> {
    return this.feedbackRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async getUnreadFeedbacks(): Promise<Feedback[]> {
    return this.feedbackRepository.find({
      where: { isRead: false },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async getFeedbackById(id: number): Promise<Feedback> {
    const feedback = await this.feedbackRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!feedback) {
      throw new NotFoundException(`Отзыв с ID ${id} не найден`);
    }

    return feedback;
  }

  async markAsRead(id: number): Promise<Feedback> {
    const feedback = await this.getFeedbackById(id);
    feedback.isRead = true;
    return this.feedbackRepository.save(feedback);
  }

  async markAsUnread(id: number): Promise<Feedback> {
    const feedback = await this.getFeedbackById(id);
    feedback.isRead = false;
    return this.feedbackRepository.save(feedback);
  }

  async deleteFeedback(id: number): Promise<void> {
    const feedback = await this.getFeedbackById(id);
    await this.feedbackRepository.remove(feedback);
  }
}
