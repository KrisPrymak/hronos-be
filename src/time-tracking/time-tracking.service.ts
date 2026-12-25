import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeTracking } from './time-tracking.entity';
import { TimeEntryChange, TimeEntrySnapshot } from './time-entry-change.entity';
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

    return this.timeTrackingRepository.manager.transaction(async (manager) => {
      const entry = await manager.save(TimeTracking, { userId, projectId, date, hours });
      await manager.insert(TimeEntryChange, {
        entryId: entry.id,
        actorId: userId,
        action: 'create',
        before: null,
        after: this.snapshot(entry),
      });
      return entry;
    });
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
    return this.timeTrackingRepository.manager.transaction(async (manager) => {
      const entry = await this.findOwnedEntry(manager.getRepository(TimeTracking), id, userId);
      const before = this.snapshot(entry);
      entry.hours = hours;
      if (date !== undefined) {
        entry.date = date;
      }

      const saved = await manager.save(entry);
      await manager.insert(TimeEntryChange, {
        entryId: id,
        actorId: userId,
        action: 'update',
        before,
        after: this.snapshot(saved),
      });
      return saved;
    });
  }

  async deleteTimeEntry(id: number, userId: number): Promise<void> {
    await this.timeTrackingRepository.manager.transaction(async (manager) => {
      const entry = await this.findOwnedEntry(manager.getRepository(TimeTracking), id, userId);
      await manager.delete(TimeTracking, { id, userId });
      await manager.insert(TimeEntryChange, {
        entryId: id,
        actorId: userId,
        action: 'delete',
        before: this.snapshot(entry),
        after: null,
      });
    });
  }

  private async findOwnedEntry(repository: Repository<TimeTracking>, id: number, userId: number) {
    const entry = await repository.findOne({
      where: { id, userId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!entry) {
      throw new NotFoundException('Запись времени не найдена');
    }
    return entry;
  }

  private snapshot({ date, hours, projectId }: TimeTracking): TimeEntrySnapshot {
    return { date, hours, projectId };
  }
}
