import securityService from './index';

describe('SecurityService', () => {
  it('should authenticate admin with secret', async () => {
    const ok = await securityService.authenticate('admin', 'secret');
    expect(ok).toBe(true);
  });

  it('should not authenticate invalid user', async () => {
    const ok = await securityService.authenticate('user', 'bad');
    expect(ok).toBe(false);
  });
});
