import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { Role } from '../user/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Если роли не указаны, разрешаем доступ
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Пользователь не авторизован');
    }

    const userRole = user.role;

    // Проверяем иерархию ролей
    // SuperAdmin имеет доступ ко всему
    // Admin имеет доступ к админским и пользовательским функциям
    // User имеет доступ только к пользовательским функциям
    const hasRole = requiredRoles.some((role) => {
      if (userRole === Role.SUPER_ADMIN) {
        return true; // SuperAdmin имеет доступ ко всему
      }
      if (userRole === Role.ADMIN) {
        // Admin имеет доступ к ADMIN и USER функциям
        return role === Role.ADMIN || role === Role.USER;
      }
      if (userRole === Role.USER) {
        // User имеет доступ только к USER функциям
        return role === Role.USER;
      }
      return false;
    });

    if (!hasRole) {
      throw new ForbiddenException(
        `Недостаточно прав. Требуемая роль: ${requiredRoles.join(' или ')}`,
      );
    }

    return true;
  }
}

