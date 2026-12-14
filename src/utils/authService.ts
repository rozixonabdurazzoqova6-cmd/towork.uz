import type { AuthResult, AuthUser } from '../types/auth';

const USERS_STORAGE_KEY = 'towork_auth_users_v1';
const SESSION_STORAGE_KEY = 'towork_auth_session_v1';

interface StoredUser extends AuthUser {
  passwordHash: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashDemoPassword(password: string): string {
  let hash = 2166136261;
  for (let i = 0; i < password.length; i += 1) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function createSeedUsers(): StoredUser[] {
  return [
    {
      id: 'demo-user-1',
      fullName: 'Demo User',
      email: 'demo@towork.uz',
      passwordHash: hashDemoPassword('demo1234'),
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ];
}

function readStoredUsers(): StoredUser[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedUsers();
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = createSeedUsers();
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed as StoredUser[];
  } catch {
    return createSeedUsers();
  }
}

function writeStoredUsers(users: StoredUser[]): void {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function toPublicUser(stored: StoredUser): AuthUser {
  return {
    id: stored.id,
    fullName: stored.fullName,
    email: stored.email,
    createdAt: stored.createdAt,
  };
}

function saveSession(user: AuthUser): void {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCurrentUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser> | null;
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.fullName === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return {
        id: parsed.id,
        fullName: parsed.fullName,
        email: parsed.email,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function login(email: string, password: string): AuthResult {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { ok: false, errorKey: 'invalidEmail' };
  }
  if (password.length < 6) {
    return { ok: false, errorKey: 'passwordTooShort' };
  }

  const users = readStoredUsers();
  const passwordHash = hashDemoPassword(password);
  const found = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.passwordHash === passwordHash
  );

  if (!found) {
    return { ok: false, errorKey: 'invalidCredentials' };
  }

  const publicUser = toPublicUser(found);
  saveSession(publicUser);
  return { ok: true, user: publicUser };
}

export function register(
  fullName: string,
  email: string,
  password: string
): AuthResult {
  const trimmedName = fullName.trim();
  if (trimmedName.length < 2) {
    return { ok: false, errorKey: 'nameRequired' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { ok: false, errorKey: 'invalidEmail' };
  }

  if (password.length < 6) {
    return { ok: false, errorKey: 'passwordTooShort' };
  }

  const users = readStoredUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, errorKey: 'emailExists' };
  }

  const newStoredUser: StoredUser = {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `user-${Date.now()}`,
    fullName: trimmedName,
    email: normalizedEmail,
    passwordHash: hashDemoPassword(password),
    createdAt: new Date().toISOString(),
  };

  writeStoredUsers([...users, newStoredUser]);
  const publicUser = toPublicUser(newStoredUser);
  saveSession(publicUser);
  return { ok: true, user: publicUser };
}

export function logout(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
