import { type Role } from '../enums/role.enum.js';

/** What JwtStrategy attaches to request.user. */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}

/** Claims stored in the access token. */
export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}
