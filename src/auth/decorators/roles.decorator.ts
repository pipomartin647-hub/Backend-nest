import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Decora un endpoint con los roles requeridos.
 * Debe usarse junto con RolesGuard y JwtGuard.
 *
 * @example
 * @Roles(Role.ADMIN)
 * @Delete(':id')
 * remove() { ... }
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
