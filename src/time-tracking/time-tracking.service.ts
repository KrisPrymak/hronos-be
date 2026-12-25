import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeTracking } from './time-tracking.entity';
import { FindOptionsWhere, Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { UserService } from '../user/user.service';
import { ProjectService } from '../project/project.service';

@Injectable()
export class TimeTrackingService {
  constructor(
    @InjectRepository(TimeTracking)
    private timeTrackingRepository: Repository<TimeTracking>,
    private userService: UserService,
    private projectService: ProjectService,
  ) {}

  async addTimeEntry(
    userId: number,
    projectId: number,
    date: string,
    hours: number,
  ): Promise<TimeTracking> {
    // Проверяем существование пользователя и проекта
    await this.userService.getUserById(userId);
    await this.projectService.getProjectById(projectId);

    const timeEntry = this.timeTrackingRepository.create({
      userId,
      projectId,
      date,
      hours,
    });

    return this.timeTrackingRepository.save(timeEntry);
  }

  async getAllTimeEntries(): Promise<TimeTracking[]> {
    return this.timeTrackingRepository.find({
      relations: ['user', 'project'],
    });
  }

  async getTimeEntriesByUser(
    userId: number,
    from?: string,
    to?: string,
  ): Promise<TimeTracking[]> {
    await this.userService.getUserById(userId);

    if (from && to && from > to) {
      throw new BadRequestException('Начало периода должно быть раньше окончания');
    }

    const where: FindOptionsWhere<TimeTracking> = { userId };
    if (from && to) {
      where.date = Between(from, to);
    } else if (from) {
      where.date = MoreThanOrEqual(from);
    } else if (to) {
      where.date = LessThanOrEqual(to);
    }

    return this.timeTrackingRepository.find({
      where,
      relations: ['project'],
      order: { date: 'DESC' },
    });
  }

  async getTimeEntriesByProject(projectId: number): Promise<TimeTracking[]> {
    await this.projectService.getProjectById(projectId);
    return this.timeTrackingRepository.find({
      where: { projectId },
      relations: ['user'],
    });
  }

  async updateTimeEntry(
    id: number,
    userId: number,
    hours: number,
    date?: string,
  ): Promise<TimeTracking> {
    const timeEntry = await this.findOwnedEntry(id, userId);
    timeEntry.hours = hours;
    if (date) {
      timeEntry.date = date;
    }
    return this.timeTrackingRepository.save(timeEntry);
  }

  async deleteTimeEntry(id: number, userId: number): Promise<void> {
    const result = await this.timeTrackingRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('Запись времени не найдена');
    }
  }

  private async findOwnedEntry(id: number, userId: number): Promise<TimeTracking> {
    const entry = await this.timeTrackingRepository.findOne({
      where: { id, userId },
    });
    if (!entry) {
      throw new NotFoundException('Запись времени не найдена');
    }
    return entry;
  }
}
