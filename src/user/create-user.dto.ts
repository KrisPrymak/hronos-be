import { IsString, IsEmail, IsNumber } from '@nestjs/class-validator';

export class CreateUserDto {
  @IsString({ message: 'Name must be a string' })
  name: string;

  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @IsNumber(
    { allowNaN: false, allowInfinity: false },
    { message: 'ID должен быть числом' },
  )
  departmentId: number;

  @IsString({ message: 'Position must be a string' })
  positionId: number;
}
