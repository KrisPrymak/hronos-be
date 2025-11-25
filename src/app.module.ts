import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HelloController } from './hello/hello.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/user.entity';
import { UserModule } from './user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './auth/jwt.strategy';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { ProtectedController } from './protected/protected.controller';
import { DepartmentModule } from './department/department.module';
import { Department } from './department/department.entity';
import { Position } from './position/position.entity';
import { PositionModule } from './position/position.module';
import { Project } from './project/project.entity';
import { ProjectController } from './project/project.controller';
import { ProjectService } from './project/project.service';
import { TimeTracking } from './time-tracking/time-tracking.entity';
import { TimeTrackingController } from './time-tracking/time-tracking.controller';
import { TimeTrackingService } from './time-tracking/time-tracking.service';
import { Feedback } from './feedback/feedback.entity';
import { FeedbackController } from './feedback/feedback.controller';
import { FeedbackService } from './feedback/feedback.service';
import { News } from './news/news.entity';
import { NewsController } from './news/news.controller';
import { NewsService } from './news/news.service';
import { ReportsController } from './reports/reports.controller';
import { UploadController } from './upload/upload.controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'nestjs_db',
      entities: [
        User,
        Department,
        Position,
        Project,
        TimeTracking,
        Feedback,
        News,
      ],
      synchronize: true,
      logging: true,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    }),
    TypeOrmModule.forFeature([
      Project,
      TimeTracking,
      Feedback,
      News,
      User,
    ]),
    UserModule,
    DepartmentModule,
    PositionModule,
    JwtModule.register({
      secret: 'yourSecretKey',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [
    AppController,
    HelloController,
    AuthController,
    ProtectedController,
    ProjectController,
    TimeTrackingController,
    FeedbackController,
    NewsController,
    ReportsController,
    UploadController,
  ],
  providers: [
    AppService,
    JwtStrategy,
    AuthService,
    ProjectService,
    TimeTrackingService,
    FeedbackService,
    NewsService,
  ],
})
export class AppModule {}
