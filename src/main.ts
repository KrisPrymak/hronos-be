import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  app.enableCors({
    origin: true, // Разрешить все источники (можно указать конкретный: 'http://localhost:5173')
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  });

  // Статическая раздача файлов
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // Настройка Swagger
  const config = new DocumentBuilder()
    .setTitle('NestJS API')
    .setDescription(
      'API для управления пользователями, департаментами, проектами, учетом времени, обратной связью и новостями',
    )
    .setVersion('1.0')
    .addTag('users', 'Управление пользователями')
    .addTag('departments', 'Управление департаментами')
    .addTag('positions', 'Управление должностями')
    .addTag('projects', 'Управление проектами')
    .addTag('time-tracking', 'Учет времени')
    .addTag('feedback', 'Обратная связь')
    .addTag('news', 'Новости')
    .addTag('reports', 'Отчеты и экспорт данных')
    .addTag('upload', 'Загрузка файлов')
    .addTag('auth', 'Аутентификация')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3001);
  console.log(`Сервер запущен на http://localhost:3001`);
  console.log(`Swagger документация доступна на http://localhost:3001/api`);
  console.log(
    `Загруженные файлы доступны по адресу http://localhost:3001/uploads/`,
  );
}

bootstrap().catch(console.error);
