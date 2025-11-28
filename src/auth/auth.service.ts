import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User } from '../user/user.entity';
import { JwtPayload } from './jwt-payload.interface';
import { CreateUserDto } from '../user/create-user.dto';
import { Role } from '../user/role.enum';
import * as bcrypt from 'bcryptjs';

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
}
