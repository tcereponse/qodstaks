-- Seed data
INSERT INTO skills (name, category, description, level, tags) VALUES
  ('TypeScript', 'language', 'Langage TypeScript', 'expert', '["typescript", "javascript"]'),
  ('React', 'framework', 'Framework React', 'advanced', '["react", "frontend"]'),
  ('Next.js', 'framework', 'Framework Next.js', 'advanced', '["nextjs", "react", "ssr"]'),
  ('Hono', 'framework', 'Framework Hono', 'intermediate', '["hono", "api", "backend"]'),
  ('Supabase', 'database', 'Base de donnees Supabase', 'advanced', '["supabase", "postgres"]'),
  ('Docker', 'devops', 'Conteneurisation Docker', 'intermediate', '["docker", "containers"]'),
  ('GitHub Actions', 'devops', 'CI/CD GitHub Actions', 'intermediate', '["ci", "cd", "github"]')
ON CONFLICT DO NOTHING;
