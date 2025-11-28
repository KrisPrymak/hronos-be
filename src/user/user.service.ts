import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { Repository } from 'typeorm';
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
    password?: string,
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

    const hashedPassword = password
      ? await bcrypt.hash(password, 10)
      : undefined;

    const user = this.userRepository.create({
      name,
      email,
      departmentId,
      positionId,
      password: hashedPassword,
      photo,
      role: role || Role.USER, // По умолчанию роль USER
    });
    return this.userRepository.save(user);
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find();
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
    });

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUserById(id: number): Promise<User> {
    console.log('Поиск пользователя по ID:', id, typeof id);

    const user = await this.userRepository.findOne({
      where: { id },
    });
    console.log('Найденный пользователь:', user);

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

  async initSuperAdmin(): Promise<User> {
    // 1. Создаем или находим департамент
    let department = (await this.departmentService.getAllDepartments())[0];
    if (!department) {
      department = await this.departmentService.createDepartment(
        'Administration',
        'Main department',
      );
    }

    // 2. Создаем или находим должность
    let position = (await this.positionService.getAllPositions())[0];
    if (!position) {
      position = await this.positionService.createPosition(
        'Super Admin',
        'System Administrator',
      );
    }

    // 3. Создаем пользователя
    const email = 'superadmin@hronos.com';
    const existingUser = await this.findOneByEmail(email);
    if (existingUser) {
      // Если супер-админ уже есть, обновляем ему пароль (для восстановления доступа)
      existingUser.password = await bcrypt.hash('superadmin123', 10);
      return this.userRepository.save(existingUser);
    }

    const hashedPassword = await bcrypt.hash('superadmin123', 10);

    const user = this.userRepository.create({
      name: 'Super Admin',
      email,
      departmentId: department.id,
      positionId: position.id,
      role: Role.SUPER_ADMIN,
      password: hashedPassword,
    });

    return this.userRepository.save(user);
  }

  async setResetToken(id: number, token: string, expires: Date): Promise<void> {
    const user = await this.getUserById(id);
    user.resetPasswordToken = token;
    user.resetPasswordExpires = expires;
    await this.userRepository.save(user);
  }

  async findUserByResetToken(token: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { resetPasswordToken: token },
      select: ['id', 'password', 'resetPasswordExpires'],
    });
  }

  async updatePassword(id: number, newPasswordHash: string): Promise<void> {
    const user = await this.getUserById(id);
    user.password = newPasswordHash;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await this.userRepository.save(user);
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
