import { jwtDecode } from 'jwt-decode';

export interface AuthUser {
  id: string;
  email: string;
  orgId: string;
  role: 'admin' | 'editor' | 'viewer';
}

export class AuthGateway {
  private static accessToken: string | null = null;
  private static refreshToken: string | null = null;
  private static currentUser: AuthUser | null = null;

  static async initialize(): Promise<void> {
    const token = localStorage.getItem('accessToken');
    if (token) {
      await this.validateToken(token);
    }
  }

  static async login(email: string, password: string): Promise<AuthUser> {
    // TODO: Replace with actual API call
    const mockToken = 'mock.jwt.token';
    const user: AuthUser = {
      id: 'user_123',
      email,
      orgId: 'org_default',