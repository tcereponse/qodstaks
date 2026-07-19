import skillsLoader from './skills-loader';

describe('SkillsLoader', () => {
  it('should load and retrieve a skill', () => {
    skillsLoader.loadSkill('testSkill', { run: () => 'ok' });
    const skill = skillsLoader.getSkill('testSkill');
    expect(skill.run()).toBe('ok');
  });

  it('should list skills', () => {
    expect(skillsLoader.listSkills()).toContain('testSkill');
  });
});
