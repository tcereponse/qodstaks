// Dynamic Skills Loader - Qodstaks
// Hot-reload and manage AI skills

export class SkillsLoader {
  private skills: Record<string, any> = {};

  loadSkill(name: string, skillModule: any) {
    this.skills[name] = skillModule;
  }

  getSkill(name: string) {
    return this.skills[name];
  }

  listSkills() {
    return Object.keys(this.skills);
  }
}

export default new SkillsLoader();
