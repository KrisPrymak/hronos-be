import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/user/create-user.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Регистрация нового пользователя' })
  @ApiBody({
    description: 'Данные для регистрации пользователя',
    schema: {
      type: 'object',
      required: ['name', 'email'],
      properties: {
        name: { type: 'string', example: 'Иван Иванов' },
        email: { type: 'string', example: 'ivan@example.com' },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Пользователь зарегистрирован, возвращен JWT токен',
  })
  @ApiResponse({
    status: 409,
    description: 'Пользователь с таким email уже существует',
  })
  async register(@Body() createUserDto: CreateUserDto): Promise<string> {
    return this.authService.register(createUserDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Вход пользователя в систему' })
  @ApiBody({
    description: 'Email для входа',
    schema: {
      type: 'object',
      required: ['email'],
      properties: {
        email: { type: 'string', example: 'ivan@example.com' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Успешный вход, возвращен JWT токен',
  })
  @ApiResponse({
    status: 401,
    description: 'Неверный email или пользователь не найден',
  })
  async login(@Body() body: { email: string }): Promise<string> {
    return this.authService.login(body.email);
  }
}
