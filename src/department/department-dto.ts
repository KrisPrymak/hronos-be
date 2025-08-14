import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateDepartmentDto {
  @IsNotEmpty({ message: 'Название департамента не может быть пустым' })
  @IsString({ message: 'Название департамента должно быть строкой' })
  name: string;
}

export class UpdateDepartmentDto {
  @IsNotEmpty({ message: 'ID департамента не может быть пустым' })
  @IsNumber(
    { allowNaN: false, allowInfinity: false },
    { message: 'ID должен быть числом' },
  )
  id: number;

  @IsNotEmpty({ message: 'Название департамента не может быть пустым' })
  @IsString({ message: 'Название департамента должно быть строкой' })
  name: string;
}
