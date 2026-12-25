import type { User } from './user.entity';

export function toPublicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    departmentId: user.departmentId,
    positionId: user.positionId,
    photo: user.photo,
    role: user.role,
  };
}
