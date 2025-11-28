import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Department } from './department.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  async createDepartment(
    name: string,
    description?: string,
  ): Promise<Department> {
    const department = this.departmentRepository.create({ name, description });
    return this.departmentRepository.save(department);
  }

  async getAllDepartments(): Promise<Department[]> {
    return this.departmentRepository.find();
  }

  async getDepartmentById(id: number): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException(`Департамент с ID ${id} не найден`);
    }
    return department;
  }

  async updateDepartment(
    id: number,
    name: string,
    description?: string,
  ): Promise<Department> {
    const department = await this.getDepartmentById(id);
    department.name = name;
    if (description !== undefined) {
      department.description = description;
    }
    return this.departmentRepository.save(department);
  }

  async deleteDepartment(id: number): Promise<void> {
    const department = await this.getDepartmentById(id);
    try {
      await this.departmentRepository.remove(department);
    } catch (error) {
      // Postgres error code for foreign key violation
      if (error.code === '23503') {
        throw new BadRequestException(
          'Нельзя удалить департамент с привязанными сотрудниками. Сначала переведите коллег в другой департамент.',
        );
      }
      throw error;
    }
  }
}
