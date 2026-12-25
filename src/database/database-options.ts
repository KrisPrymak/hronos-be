import type { DataSourceOptions } from 'typeorm';

import { Department } from '../department/department.entity';
import { Feedback } from '../feedback/feedback.entity';
import { News } from '../news/news.entity';
import { Position } from '../position/position.entity';
import { Project } from '../project/project.entity';
import { TimeEntryChange } from '../time-tracking/time-entry-change.entity';
import { TimeTracking } from '../time-tracking/time-tracking.entity';
import { User } from '../user/user.entity';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const connection = url ? { url } : {
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_DATABASE ?? 'nestjs_db',
};

export const databaseOptions: DataSourceOptions = {
  type: 'postgres',
  ...connection,
  entities: [User, Department, Position, Project, TimeTracking, TimeEntryChange, Feedback, News],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
};
