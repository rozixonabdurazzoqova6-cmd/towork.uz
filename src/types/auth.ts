export type AuthMode = 'login' | 'register';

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
  createdAt: string;
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; errorKey: AuthErrorKey };
