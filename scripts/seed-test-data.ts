import * as bcrypt from 'bcryptjs';

import dataSource from '../src/database/data-source';
import { Department } from '../src/department/department.entity';
import { Position } from '../src/position/position.entity';
import { Project } from '../src/project/project.entity';
import { News } from '../src/news/news.entity';
import { User } from '../src/user/user.entity';
import { Role } from '../src/user/role.enum';

const accounts = [
  { prefix: 'SUPERADMIN', role: Role.SUPER_ADMIN, name: 'Тестовый супер-администратор' },
  { prefix: 'ADMIN', role: Role.ADMIN, name: 'Тестовый администратор' },
  { prefix: 'USER', role: Role.USER, name: 'Тестовый сотрудник' },
];

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Укажите ${name}`);
  }
  return value;
}

async function seed() {
  const users = await Promise.all(accounts.map(async ({ prefix, role, name }) => ({
    email: required(`${prefix}_EMAIL`),
    password: await bcrypt.hash(required(`${prefix}_PASSWORD`), 10),
    role,
    name,
  })));
  await dataSource.initialize();
  try {
    await dataSource.transaction(async (manager) => {
      if (await manager.count(User)) {
        throw new Error('Подготовка тестовых данных требует новой базы без пользователей');
      }
      const department = await manager.save(Department, { name: 'Тестовый отдел' });
      const position = await manager.save(Position, { name: 'Тестовая должность' });
      await manager.save(User, users.map((user) => ({
        ...user,
        departmentId: department.id,
        positionId: position.id,
      })));
      await manager.save(Project, { name: 'Тестовый проект', description: 'Фикстура для автотестов' });
      await manager.save(News, { title: 'Тестовая новость', content: 'Фикстура для автотестов' });
    });
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Не удалось подготовить тестовые данные');
  process.exitCode = 1;
});
