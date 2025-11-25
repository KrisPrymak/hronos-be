import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min, Max, IsNotEmpty } from 'class-validator';

export class CreateFeedbackDto {
  @ApiProperty({
    description: 'Оценка от 1 до 5',
    minimum: 1,
    maximum: 5,
    example: 4,
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  rating: number;

  @ApiProperty({
    description: 'Текст отзыва',
    example: 'Отличная работа команды!',
  })
  @IsString()
  @IsNotEmpty()
  text: string;
}
