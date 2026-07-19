import authService from './index';

describe('AuthService', () => {
  it('should login admin', async () => {
    const ok = await authService.login('admin', 'admin');
    expect(ok).toBe(true);
  });

  it('should not login invalid user', async () => {
    const ok = await authService.login('user', 'bad');
    expect(ok).toBe(false);
  });
});
