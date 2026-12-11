import { SetMetadata } from '@nestjs/common';

import { type Role } from '../enums/role.enum.js';

export const ROLES_KEY = 'roles';

/**
 * Restricts a route or controller to the given roles. Checked by RolesGuard.
 * @example
 *   @Roles(Role.ADMIN)
 *   @Get('admin-only')
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
