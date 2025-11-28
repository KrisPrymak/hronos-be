import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeTracking } from './time-tracking.entity';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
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
    date: Date,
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

    const where: any = { userId };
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
    hours: number,
    date?: Date,
  ): Promise<TimeTracking> {
    const timeEntry = await this.timeTrackingRepository.findOne({
      where: { id },
    });

    if (!timeEntry) {
      throw new NotFoundException(`Запись времени с ID ${id} не найдена`);
    }

    timeEntry.hours = hours;
    if (date) {
      timeEntry.date = date;
    }

    return this.timeTrackingRepository.save(timeEntry);
  }

  async deleteTimeEntry(id: number): Promise<void> {
    const timeEntry = await this.timeTrackingRepository.findOne({
      where: { id },
    });

    if (!timeEntry) {
      throw new NotFoundException(`Запись времени с ID ${id} не найдена`);
    }

    await this.timeTrackingRepository.remove(timeEntry);
  }
}
