import { IsEnum } from '@nestjs/class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from './role.enum';

export class UpdateUserRoleDto {
  @ApiProperty({ enum: Role, description: 'Новая роль пользователя' })
  @IsEnum(Role, { message: 'Role must be one of: user, admin, super_admin' })
  role: Role;
}

