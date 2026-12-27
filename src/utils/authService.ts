import type { AuthResult, AuthUser, UserRole } from '../types/auth';

const USERS_STORAGE_KEY = 'towork_auth_users_v2';
const SESSION_STORAGE_KEY = 'towork_auth_session_v2';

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
      id: 'demo-hr-1',
      fullName: 'Dilshoda Karimova',
      email: 'hr@towork.uz',
      role: 'company_admin',
      companyId: 'comp-algorix',
      companyName: 'Algorix Digital LLC',
      passwordHash: hashDemoPassword('demo1234'),
      createdAt: '2026-01-05T09:00:00.000Z',
    },
    {
      id: 'demo-user-1',
      fullName: 'Demo HR User',
      email: 'demo@towork.uz',
      role: 'company_admin',
      companyId: 'comp-algorix',
      companyName: 'Algorix Digital LLC',
      passwordHash: hashDemoPassword('demo1234'),
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'demo-admin-1',
      fullName: 'Azizbek Super Admin',
      email: 'admin@towork.uz',
      role: 'super_admin',
      passwordHash: hashDemoPassword('admin1234'),
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'demo-cand-1',
      fullName: 'Jasur Karimov',
      email: 'candidate@towork.uz',
      role: 'candidate',
      passwordHash: hashDemoPassword('demo1234'),
      createdAt: '2026-01-10T12:00:00.000Z',
    },
  ];
}

function normalizeUserRole(value: unknown): UserRole {
  if (value === 'super_admin' || value === 'company_admin' || value === 'candidate') {
    return value;
  }
  return 'company_admin';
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
    // Ensure required role seed accounts always exist for demo access
    const existing = parsed as StoredUser[];
    const seeds = createSeedUsers();
    let changed = false;
    for (const s of seeds) {
      if (!existing.some((u) => u.email.toLowerCase() === s.email.toLowerCase())) {
        existing.push(s);
        changed = true;
      }
    }
    if (changed) {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(existing));
    }
    return existing;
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
    role: normalizeUserRole(stored.role),
    companyId: stored.companyId,
    companyName: stored.companyName,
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
        role: normalizeUserRole(parsed.role),
        companyId: typeof parsed.companyId === 'string' ? parsed.companyId : undefined,
        companyName: typeof parsed.companyName === 'string' ? parsed.companyName : undefined,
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
  password: string,
  role: UserRole = 'company_admin',
  companyName?: string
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

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `user-${Date.now()}`;

  const safeRole: UserRole = role === 'super_admin' ? 'company_admin' : role;
  const resolvedCompanyName =
    safeRole === 'company_admin'
      ? companyName?.trim() || `${trimmedName} Company`
      : undefined;

  const newStoredUser: StoredUser = {
    id,
    fullName: trimmedName,
    email: normalizedEmail,
    role: safeRole,
    companyId: safeRole === 'company_admin' ? 'comp-algorix' : undefined,
    companyName: resolvedCompanyName,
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
