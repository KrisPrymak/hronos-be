import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

interface RequestWithHeaders extends Request {
  headers: Request['headers'] & {
    authorization?: string;
  };
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<RequestWithHeaders>();
    const authHeader = request.headers?.authorization;

    console.log('=== JWT AUTH GUARD CAN ACTIVATE ===');
    console.log('Method:', request.method);
    console.log('URL:', request.url);
    console.log('Authorization header:', authHeader);
    console.log('Has Bearer token:', authHeader?.startsWith('Bearer '));
    console.log('All headers:', JSON.stringify(request.headers, null, 2));
    console.log('Headers keys:', Object.keys(request.headers || {}));

    // OPTIONS запросы (preflight) не требуют авторизации
    if (request.method === 'OPTIONS') {
      console.log('⚠️ OPTIONS request - skipping auth');
      return true;
    }

    // Если токен не передан, логируем это
    if (!authHeader) {
      console.warn('⚠️ WARNING: Authorization header is missing!');
      console.warn('⚠️ Request will be rejected with 401');
      console.warn('⚠️ Check if frontend sends Authorization header');
    } else if (!authHeader.startsWith('Bearer ')) {
      console.warn(
        '⚠️ WARNING: Authorization header does not start with "Bearer "',
      );
      console.warn('⚠️ Header value:', authHeader);
    }

    const result = super.canActivate(context);
    console.log('Can activate result:', result);
    console.log('===================================');
    return result;
  }

  handleRequest<TUser = any>(
    err: Error | null,
    user: TUser | false,
    info: Error | string | undefined,
    context?: ExecutionContext,
    status?: number,
  ): TUser {
    console.log('=== JWT GUARD HANDLE REQUEST ===');
    console.log('Error:', err);
    console.log('Info:', info);
    console.log('User:', user);
    console.log('================================');

    // Если есть ошибка или пользователь не найден
    if (err || !user) {
      console.error('Authentication failed:', { err, user, info });

      // Определяем причину ошибки
      let errorMessage = 'Не авторизован';
      if (info) {
        if (typeof info === 'string') {
          errorMessage = info;
        } else if (info instanceof Error) {
          errorMessage = info.message;
        }
      }
      if (err) {
        errorMessage = err.message || errorMessage;
      }

      // Выбрасываем UnauthorizedException вместо обычной ошибки
      throw new UnauthorizedException(errorMessage);
    }

    // Вызываем родительский метод с правильными параметрами
    // В NestJS Passport Guard handleRequest может вызываться с разным количеством параметров
    if (context !== undefined && status !== undefined) {
      return super.handleRequest(err, user, info, context, status);
    } else if (context !== undefined) {
      return super.handleRequest(err, user, info, context);
    } else {
      // Если context не передан, просто возвращаем user (он уже проверен выше)
      return user as TUser;
    }
  }
}
