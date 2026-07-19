// Auth Service - Qodstaks
// User/session authentication

export class AuthService {
  async login(username: string, password: string) {
    // TODO: Implement login logic
    return username === 'admin' && password === 'admin';
  }
}

export default new AuthService();
