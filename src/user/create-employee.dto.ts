import { IsEmail, IsEnum, IsNumberString, IsOptional, IsString, MinLength } from '@nestjs/class-validator';
import { Role } from './role.enum';

export class CreateEmployeeDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsNumberString({ no_symbols: true })
  departmentId: string;

  @IsNumberString({ no_symbols: true })
  positionId: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
