import * as bcrypt from 'bcryptjs';

import dataSource from '../src/database/data-source';
import { Department } from '../src/department/department.entity';
import { Position } from '../src/position/position.entity';
import { User } from '../src/user/user.entity';
import { Role } from '../src/user/role.enum';

async function bootstrap() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!email || !password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('Укажите BOOTSTRAP_ADMIN_EMAIL и BOOTSTRAP_ADMIN_PASSWORD (от 12 символов и до 72 байт)');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await dataSource.initialize();
  try {
    await dataSource.transaction(async (manager) => {
      await manager.query('LOCK TABLE "user" IN SHARE ROW EXCLUSIVE MODE');
      if (await manager.existsBy(User, { role: Role.SUPER_ADMIN })) {
        throw new Error('Первый супер-администратор уже создан');
      }
      if (await manager.existsBy(User, { email })) {
        throw new Error('Указанный email уже занят');
      }

      const department = await manager.findOneBy(Department, { name: 'Администрация' })
        ?? await manager.save(Department, { name: 'Администрация' });
      const position = await manager.findOneBy(Position, { name: 'Администратор' })
        ?? await manager.save(Position, { name: 'Администратор' });

      await manager.save(User, {
        name: 'Супер-администратор',
        email,
        password: passwordHash,
        role: Role.SUPER_ADMIN,
        departmentId: department.id,
        positionId: position.id,
      });
    });
    console.log('Первый супер-администратор создан');
  } finally {
    await dataSource.destroy();
  }
}

bootstrap().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Не удалось создать первого супер-администратора');
  process.exitCode = 1;
});
