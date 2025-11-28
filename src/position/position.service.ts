import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Position } from './position.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PositionService {
  constructor(
    @InjectRepository(Position)
    private positionRepository: Repository<Position>,
  ) {}

  async createPosition(name: string, description?: string): Promise<Position> {
    const position = this.positionRepository.create({ name, description });
    return this.positionRepository.save(position);
  }

  async getAllPositions(): Promise<Position[]> {
    return this.positionRepository.find();
  }

  async getPositionById(id: number): Promise<Position> {
    const position = await this.positionRepository.findOne({
      where: { id },
    });
    if (!position) {
      throw new NotFoundException(`Должность с ID ${id} не найдена`);
    }
    return position;
  }

  async updatePosition(
    id: number,
    name: string,
    description?: string,
  ): Promise<Position> {
    const position = await this.getPositionById(id);
    position.name = name;
    if (description !== undefined) {
      position.description = description;
    }
    return this.positionRepository.save(position);
  }

  async deletePosition(id: number): Promise<void> {
    const position = await this.getPositionById(id);
    try {
      await this.positionRepository.remove(position);
    } catch (error) {
      if (error.code === '23503') {
        throw new BadRequestException(
          'Нельзя удалить должность, которая назначена сотрудникам. Сначала измените должность у сотрудников.',
        );
      }
      throw error;
    }
  }
}
