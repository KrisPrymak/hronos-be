import { Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from './jwt-payload.interface';
import { ExtractJwt } from 'passport-jwt';
import { getJwtSecret } from './jwt-config';
import { UserService } from '../user/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: getJwtSecret(),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userService.findSessionUser(payload.sub);
    if (!user || user.role !== payload.role) {
      throw new UnauthorizedException('Войдите заново');
    }

    return { userId: user.id, email: user.email, role: user.role };
  }
}
