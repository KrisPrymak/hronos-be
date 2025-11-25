import { Role } from '../user/role.enum';

export interface JwtPayload {
  email: string;
  sub: number; // sub - это идентификатор пользователя
  role: Role; // роль пользователя
}
