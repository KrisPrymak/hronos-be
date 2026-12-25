import { Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { JwtPayload } from './jwt-payload.interface';
import { ExtractJwt } from 'passport-jwt';
import { getJwtSecret } from './jwt-config';
import { Role } from '../user/role.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: getJwtSecret(),
      algorithms: ['HS256'],
    });
  }

  validate(payload: JwtPayload) {
    // Логирование для отладки
    console.log('=== JWT STRATEGY VALIDATE ===');
    console.log('JWT Payload:', JSON.stringify(payload, null, 2));
    console.log('Payload sub (userId):', payload.sub);
    console.log('Payload email:', payload.email);
    console.log('Payload role:', payload.role);

    const user = {
      userId: payload.sub,
      email: payload.email,
      role: (payload.role as Role) || Role.USER, // Если роль не установлена, используем USER по умолчанию
    };

    console.log('Returned user object:', JSON.stringify(user, null, 2));
    console.log('==============================');

    return user; // Данные из payload токена
  }
}
