import { Injectable, UnauthorizedException, BadRequestException, Logger, ServiceUnavailableException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';
import { JwtPayload } from './jwt-payload.interface';
import { CreateUserDto } from '../user/create-user.dto';
import { Role } from '../user/role.enum';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  async register(userData: CreateUserDto): Promise<string> {
    // Для регистрации через Auth используем департамент по умолчанию (ID: 1)
    // В реальном проекте можно сделать отдельную логику
    const user = await this.userService.createUser(
      userData.name,
      userData.email,
      userData.departmentId,
      Number(userData.positionId),
      userData.password,
    );
    return this.generateJwt(user);
  }

  async login(email: string, pass: string): Promise<string> {
    const user = await this.validateUser(email, pass);
    return this.generateJwt(user);
  }

  private generateJwt(user: User): string {
    const payload: JwtPayload = {
      email: user.email,
      sub: user.id,
      role: (user.role as Role) || Role.USER, // Если роль не установлена, используем USER по умолчанию
    };
    return this.jwtService.sign(payload);
  }

  async validateUser(email: string, pass: string): Promise<User> {
    const user = await this.userService.findOneByEmail(email);
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return user;
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.PASSWORD_RESET_FROM;
    const frontendUrl = process.env.FRONTEND_URL;
    if (!apiKey || !from || !frontendUrl) {
      throw new ServiceUnavailableException('Восстановление пароля временно недоступно');
    }

    const link = new URL('/reset-password', frontendUrl);
    const response = { message: 'Если аккаунт существует, мы отправим ссылку для сброса пароля.' };
    const user = await this.userService.findOneByEmail(email);
    if (!user) {
      return response;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const digest = crypto.createHash('sha256').update(token).digest('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    const cooldownThreshold = new Date(expires.getTime() - 60 * 1000);
    if (!(await this.userService.setResetToken(user.id, digest, expires, cooldownThreshold))) {
      return response;
    }

    link.searchParams.set('token', token);
    try {
      const delivery = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [user.email],
          subject: 'Восстановление пароля в Хроносе',
          text: `Ссылка действует один час: ${link.toString()}`,
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (!delivery.ok) {
        throw new Error('Почтовый сервис отклонил запрос');
      }
    } catch {
      await this.userService.clearResetToken(user.id, digest);
      this.logger.warn('Не удалось отправить письмо для восстановления пароля');
    }

    return response;
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    if (Buffer.byteLength(newPassword, 'utf8') > 72) {
      throw new BadRequestException('Пароль должен занимать не более 72 байт');
    }

    const digest = crypto.createHash('sha256').update(token).digest('hex');
    if (!(await this.userService.hasValidResetToken(digest))) {
      throw new BadRequestException('Неверный или устаревший токен');
    }
    const password = await bcrypt.hash(newPassword, 10);
    if (!(await this.userService.consumeResetToken(digest, password))) {
      throw new BadRequestException('Неверный или устаревший токен');
    }

    return { message: 'Пароль успешно изменен' };
  }
}
