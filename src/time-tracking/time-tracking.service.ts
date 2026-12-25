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
      withDeleted: true,
    });
  }

  async getTimeReport(from: string, to: string) {
    const rows = await this.timeTrackingRepository.createQueryBuilder('entry')
      .withDeleted()
      .innerJoin('entry.user', 'employee')
      .innerJoin('entry.project', 'project')
      .select('employee.id', 'userId')
      .addSelect('employee.name', 'employee')
      .addSelect('project.id', 'projectId')
      .addSelect('project.name', 'project')
      .addSelect('SUM(entry.hours)', 'hours')
      .where('entry.date BETWEEN :from AND :to', { from, to })
      .groupBy('employee.id')
      .addGroupBy('project.id')
      .orderBy('employee.id', 'ASC')
      .addOrderBy('project.id', 'ASC')
      .getRawMany<{ userId: number; employee: string; projectId: number; project: string; hours: string }>();

    return rows.map((row) => ({ ...row, hours: Number(row.hours) }));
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
      withDeleted: true,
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
    const result = await this.timeTrackingRepository.update({ id, userId }, { hours, date });
    if (!result.affected) {
      throw new NotFoundException('Запись времени не найдена');
    }

    const entry = await this.timeTrackingRepository.findOneBy({ id, userId });
    if (!entry) {
      throw new NotFoundException('Запись времени не найдена');
    }
    return entry;
  }

  async deleteTimeEntry(id: number, userId: number): Promise<void> {
    const result = await this.timeTrackingRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('Запись времени не найдена');
    }
  }
}
