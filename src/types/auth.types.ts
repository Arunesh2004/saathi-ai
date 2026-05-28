export interface AuthUser {
  id: string;
  name: string;
  phoneNumber?: string;
  email?: string;
  avatar: string;
  provider: 'phone' | 'google';
  createdAt: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

export type AuthProviderType = 'phone' | 'google';

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
}
