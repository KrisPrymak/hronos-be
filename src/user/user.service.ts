import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { IsNull, LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DepartmentService } from '../department/department.service';
import { PositionService } from '../position/position.service';
import { Role } from './role.enum';
import * as bcrypt from 'bcryptjs';

@Injectable() // Декоратор, который говорит NestJS, что этот класс является сервисом.
export class UserService {
  constructor(
    @InjectRepository(User) // Декоратор, который говорит NestJS, что это поле является репозиторием для работы с сущностью User.
    private userRepository: Repository<User>,
    private departmentService: DepartmentService,
    private positionService: PositionService,
  ) {}

  async createUser(
    name: string,
    email: string,
    departmentId: number,
    positionId: number,
    password: string,
    photo?: string,
    role?: Role,
  ): Promise<User> {
    // Проверяем существование пользователя с таким email
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('Пользователь с таким email уже существует');
    }

    // Проверяем существование департамента и должности
    await this.departmentService.getDepartmentById(departmentId);
    await this.positionService.getPositionById(positionId);

    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('Пароль должен занимать не более 72 байт');
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      name,
      email,
      departmentId,
      positionId,
      password: hashedPassword,
      photo,
      role: role || Role.USER, // По умолчанию роль USER
    });
    const saved = await this.userRepository.save(user);
    delete saved.password;
    return saved;
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find();
  }

  getUsersForReport(): Promise<User[]> {
    return this.userRepository.find({ relations: ['department'], order: { id: 'ASC' } });
  }

  async getUsersPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const [users, total] = await this.userRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'ASC' },
    });

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  findSessionUser(id: number): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      select: ['id', 'email', 'role'],
    });
  }

  async getUserById(id: number): Promise<User> {

    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    return user;
  }

  async updateUser(
    id: number,
    updateData: {
      name?: string;
      email?: string;
      departmentId?: number;
      positionId?: number;
      role?: Role;
    },
  ): Promise<User> {
    const user = await this.getUserById(id);

    // Проверяем уникальность email если он обновляется
    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateData.email },
      });
      if (existingUser) {
        throw new ConflictException(
          'Пользователь с таким email уже существует',
        );
      }
    }

    // Проверяем существование департамента если он обновляется
    if (updateData.departmentId) {
      await this.departmentService.getDepartmentById(updateData.departmentId);
    }

    // Проверяем существование должности если она обновляется
    if (updateData.positionId) {
      await this.positionService.getPositionById(updateData.positionId);
    }

    // Обновляем поля
    if (updateData.name) user.name = updateData.name;
    if (updateData.email) user.email = updateData.email;
    if (updateData.departmentId) user.departmentId = updateData.departmentId;
    if (updateData.positionId) user.positionId = updateData.positionId;
    if (updateData.role) user.role = updateData.role;

    return this.userRepository.save(user);
  }

  async updateProfile(
    id: number,
    updateData: {
      name?: string;
      email?: string;
      departmentId?: number;
      positionId?: number;
    },
  ): Promise<User> {
    const user = await this.getUserById(id);

    // Проверяем уникальность email если он обновляется
    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateData.email },
      });
      if (existingUser) {
        throw new ConflictException(
          'Пользователь с таким email уже существует',
        );
      }
    }

    // Проверяем существование департамента если он обновляется
    if (updateData.departmentId) {
      await this.departmentService.getDepartmentById(updateData.departmentId);
    }

    // Проверяем существование должности если она обновляется
    if (updateData.positionId) {
      await this.positionService.getPositionById(updateData.positionId);
    }

    // Обновляем поля
    if (updateData.name) user.name = updateData.name;
    if (updateData.email) user.email = updateData.email;
    if (updateData.departmentId) user.departmentId = updateData.departmentId;
    if (updateData.positionId) user.positionId = updateData.positionId;

    return this.userRepository.save(user);
  }

  async updateRole(id: number, role: Role): Promise<User> {
    const user = await this.getUserById(id);
    user.role = role;
    return this.userRepository.save(user);
  }

  async setResetToken(id: number, digest: string, expires: Date): Promise<boolean> {
    const nextAllowed = new Date(expires.getTime() - 59 * 60 * 1000);
    const result = await this.userRepository.update(
      [
        { id, resetPasswordExpires: IsNull() },
        { id, resetPasswordExpires: LessThanOrEqual(nextAllowed) },
      ],
      { resetPasswordToken: digest, resetPasswordExpires: expires },
    );
    return Boolean(result.affected);
  }

  async clearResetToken(id: number, digest: string): Promise<void> {
    await this.userRepository.update(
      { id, resetPasswordToken: digest },
      { resetPasswordToken: null, resetPasswordExpires: null },
    );
  }

  hasValidResetToken(digest: string): Promise<boolean> {
    return this.userRepository.existsBy({
      resetPasswordToken: digest,
      resetPasswordExpires: MoreThan(new Date()),
    });
  }

  async consumeResetToken(digest: string, password: string): Promise<boolean> {
    const result = await this.userRepository.update(
      { resetPasswordToken: digest, resetPasswordExpires: MoreThan(new Date()) },
      { password, resetPasswordToken: null, resetPasswordExpires: null },
    );
    return Boolean(result.affected);
  }

  async deleteUser(id: number): Promise<void> {
    const user = await this.getUserById(id);
    await this.userRepository.remove(user);
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      select: [
        'id',
        'name',
        'email',
        'password',
        'role',
        'departmentId',
        'positionId',
      ],
      relations: ['department', 'position'],
    });
  }
}
