export type AuthMode = 'login' | 'register';

export type UserRole = 'super_admin' | 'company_admin' | 'candidate';

export type AuthErrorKey =
  | 'nameRequired'
  | 'invalidEmail'
  | 'passwordTooShort'
  | 'emailExists'
  | 'invalidCredentials';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  companyId?: string;
  companyName?: string;
  createdAt: string;
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; errorKey: AuthErrorKey };
