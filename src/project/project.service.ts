import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Project } from './project.entity';
import { Repository } from 'typeorm';
import { TimeTracking } from '../time-tracking/time-tracking.entity';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(TimeTracking)
    private timeTrackingRepository: Repository<TimeTracking>,
  ) {}

  async createProject(
    name: string,
    description?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<Project> {
    const project = this.projectRepository.create({
      name,
      description,
      startDate,
      endDate,
    });
    return this.projectRepository.save(project);
  }

  async getAllProjects(): Promise<Project[]> {
    return this.projectRepository.find();
  }

  async getProjectById(id: number): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id },
    });
    if (!project) {
      throw new NotFoundException(`Проект с ID ${id} не найден`);
    }
    return project;
  }

  async updateProject(
    id: number,
    name: string,
    description?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<Project> {
    const project = await this.getProjectById(id);
    project.name = name;
    if (description !== undefined) project.description = description;
    if (startDate !== undefined) project.startDate = startDate;
    if (endDate !== undefined) project.endDate = endDate;
    return this.projectRepository.save(project);
  }

  async deleteProject(id: number): Promise<void> {
    const project = await this.getProjectById(id);

    // Проверяем, есть ли связанные записи времени
    const timeEntries = await this.timeTrackingRepository.find({
      where: { projectId: id },
    });

    if (timeEntries.length > 0) {
      throw new BadRequestException(
        `Невозможно удалить проект. Существует ${timeEntries.length} записей времени, связанных с этим проектом. Сначала удалите или измените эти записи.`,
      );
    }

    await this.projectRepository.remove(project);
  }
}
