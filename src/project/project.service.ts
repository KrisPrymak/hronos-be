import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Project } from './project.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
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

    await this.projectRepository.softRemove(project);
  }
}
