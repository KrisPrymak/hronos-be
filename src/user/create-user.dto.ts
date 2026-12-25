import { IsString, IsEmail, IsInt, Min, IsNumberString, MinLength } from '@nestjs/class-validator';

export class CreateUserDto {
  @IsString({ message: 'Name must be a string' })
  name: string;

  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsInt()
  @Min(1)
  departmentId: number;

  @IsNumberString({ no_symbols: true })
  positionId: string;
}
