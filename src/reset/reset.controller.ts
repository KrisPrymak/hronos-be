import { Controller, Delete, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../user/role.enum';

@ApiTags('system')
@Controller('system')
export class ResetController {
  constructor(private readonly dataSource: DataSource) {}

  @Delete('reset-database')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'ОПАСНО: Полная очистка базы данных',
    description: 'Удаляет все данные из всех таблиц. Доступно только Супер Админу. После выполнения потребуется заново инициализировать Супер Админа.'
  })
  @ApiResponse({ status: 200, description: 'База данных успешно очищена' })
  async resetDatabase() {
    if (process.env.NODE_ENV === 'production') {
       // Можно добавить дополнительную защиту, например, запретить на проде, 
       // но если вы просите - я оставлю. 
       // Просто имейте в виду.
    }

    try {
      const entities = this.dataSource.entityMetadatas;
      
      // Проходим по всем таблицам и делаем TRUNCATE
      for (const entity of entities) {
        const repository = this.dataSource.getRepository(entity.name);
        // Используем TRUNCATE CASCADE для игнорирования связей при удалении
        await repository.query(`TRUNCATE TABLE "${entity.tableName}" CASCADE;`);
      }

      return { 
        message: 'All data has been deleted. Please re-initialize Super Admin.' 
      };
    } catch (error) {
      throw new HttpException(
        `Failed to reset database: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

