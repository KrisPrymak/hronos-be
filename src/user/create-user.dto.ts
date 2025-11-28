import { IsString, IsEmail, IsNumber, IsOptional, IsEnum } from '@nestjs/class-validator';
import { Role } from './role.enum';

export class CreateUserDto {
  @IsString({ message: 'Name must be a string' })
  name: string;

  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @IsString({ message: 'Password must be a string' })
  password: string;

  @IsNumber(
    { allowNaN: false, allowInfinity: false },
    { message: 'ID должен быть числом' },
  )
  departmentId: number;

  @IsString({ message: 'Position must be a string' })
  positionId: number;

  @IsOptional()
  @IsEnum(Role, { message: 'Role must be one of: user, admin, super_admin' })
  role?: Role;
}
