import { Controller, Get } from '@nestjs/common';

@Controller('hello') // Декоратор, который говорит NestJS, что данный класс будет контроллером для обработки HTTP-запросов.
//'hello' — это путь, по которому мы будем обращаться к этому контроллеру (например, localhost:3000/hello)
export class HelloController {
  @Get() // Декоратор, который говорит NestJS, что данный метод будет обрабатывать GET-запросы.
  getHello(): string {
    return 'Hello World';
  }
}
