import { Injectable, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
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
      userData.positionId,
      userData.password,
      undefined, // photo
      userData.role, // role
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
    console.log('=== GENERATING JWT TOKEN ===');
    console.log('User ID:', user.id);
    console.log('User Email:', user.email);
    console.log('User Role:', user.role);
    console.log('JWT Payload:', JSON.stringify(payload, null, 2));
    const token = this.jwtService.sign(payload);
    console.log(
      'Token generated (first 50 chars):',
      token.substring(0, 50) + '...',
    );
    console.log('=============================');
    return token;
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

  async forgotPassword(email: string): Promise<{ message: string; token: string }> {
    const user = await this.userService.findOneByEmail(email);
    if (!user) {
      throw new NotFoundException('Пользователь с таким email не найден');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 1); // Токен действует 1 час

    await this.userService.setResetToken(user.id, token, expires);

    return {
      message: 'Токен для сброса пароля создан. В реальном приложении он был бы отправлен на email.',
      token,
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<string> {
    const user = await this.userService.findUserByResetToken(token);
    if (!user) {
      throw new BadRequestException('Неверный или устаревший токен');
    }

    if (!user.resetPasswordExpires || user.resetPasswordExpires <= new Date()) {
      throw new BadRequestException('Срок действия токена истек');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userService.updatePassword(user.id, hashedPassword);

    return 'Пароль успешно изменен';
  }
}
