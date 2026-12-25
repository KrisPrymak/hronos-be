import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from '@nestjs/class-validator';
import { Role } from './role.enum';

const parseFormId = ({ value }: { value: unknown }) =>
  typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : value;

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @Transform(parseFormId)
  @IsInt()
  @Min(1)
  departmentId?: number;

  @IsOptional()
  @Transform(parseFormId)
  @IsInt()
  @Min(1)
  positionId?: number;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
