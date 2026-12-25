import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { Request, Response } from 'express';

let app: NestExpressApplication;

async function createApp() {
  if (!app) {
    app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.useGlobalPipes(new ValidationPipe());
    app.enableCors({
      origin: true,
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
    SwaggerModule.setup('api', app, document, {
      customSiteTitle: 'NestJS API Docs',
      customJs: [
        'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui-bundle.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui-standalone-preset.min.js',
      ],
      customCssUrl: [
        'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui.min.css',
      ],
    });

    await app.init();
  }
  return app;
}

async function bootstrap() {
  const appInstance = await createApp();
  await appInstance.listen(process.env.PORT ?? 3001, process.env.HOST ?? '0.0.0.0');
  console.log(`Сервер запущен на http://localhost:3001`);
  console.log(`Swagger документация доступна на http://localhost:3001/api`);
  console.log(
    `Загруженные файлы доступны по адресу http://localhost:3001/uploads/`,
  );
}

// Для Vercel serverless
export const handler = async (req: Request, res: Response): Promise<void> => {
  const appInstance = await createApp();
  const expressApp = appInstance.getHttpAdapter().getInstance();
  return new Promise((resolve) => {
    expressApp(req, res, () => {
      resolve();
    });
  });
};

// Для локального запуска
if (require.main === module) {
  bootstrap().catch(console.error);
}
