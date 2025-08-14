export interface JwtPayload {
  email: string;
  sub: number; // sub - это идентификатор пользователя
}
