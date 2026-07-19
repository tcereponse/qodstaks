export type SkillTrust = 'trusted' | 'installed';

export type SkillDescriptor = {
  name: string;
  trust: SkillTrust;
  sourcePath: string;
};
