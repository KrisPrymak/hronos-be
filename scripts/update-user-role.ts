import { DataSource } from 'typeorm';
import { User } from '../src/user/user.entity';
import { Department } from '../src/department/department.entity';
import { Position } from '../src/position/position.entity';
import { Role } from '../src/user/role.enum';

async function updateUserRole() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'postgres',
    database: 'nestjs_db',
    entities: [User, Department, Position],
    synchronize: false,
  });

  try {
    await dataSource.initialize();
    console.log('✅ Подключение к базе данных установлено');

    const userRepository = dataSource.getRepository(User);
    const email = 'ivan@gmail.com';

    const user = await userRepository.findOne({
      where: { email },
    });

    if (!user) {
      console.error(`❌ Пользователь с email ${email} не найден`);
      await dataSource.destroy();
      process.exit(1);
    }

    console.log(`📋 Найден пользователь: ${user.name} (${user.email})`);
    console.log(`📋 Текущая роль: ${user.role || 'не установлена'}`);

    user.role = Role.SUPER_ADMIN;
    await userRepository.save(user);

    console.log(`✅ Роль успешно обновлена на: ${Role.SUPER_ADMIN}`);
    console.log(`✅ Пользователь ${user.name} теперь суперадмин`);

    await dataSource.destroy();
    console.log('✅ Соединение с базой данных закрыто');
  } catch (error) {
    console.error('❌ Ошибка:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

updateUserRole();

