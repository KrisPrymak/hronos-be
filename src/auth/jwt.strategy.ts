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
    const user = {
      userId: payload.sub,
      email: payload.email,
      role: (payload.role as Role) || Role.USER, // Если роль не установлена, используем USER по умолчанию
    };

    return user;
  }
}
