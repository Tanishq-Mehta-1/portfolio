type ProjectWithTech = {
  tech?: string[] | null;
};

export type SkillsByCategory = Record<string, string[]>;

const CATEGORY_BY_TECH: Record<string, string> = {
  "c": "Languages",
  "c++": "Languages",
  "c#": "Languages",
  "go": "Languages",
  "java": "Languages",
  "javascript": "Languages",
  "typescript": "Languages",
  "python": "Languages",
  "rust": "Languages",
  "spring boot": "Frameworks / Libraries",
  "sql": "Languages",
  "opengl": "Frameworks / Libraries",
  "glsl": "Frameworks / Libraries",
  "pytorch": "Frameworks / Libraries",
  "opencv": "Frameworks / Libraries",
  "albumentations": "Frameworks / Libraries",
  "kornia": "Frameworks / Libraries",
  "torchvision": "Frameworks / Libraries",
  "scikit-learn": "Frameworks / Libraries",
  "numpy": "Frameworks / Libraries",
  "pandas": "Frameworks / Libraries",
  "react": "Frameworks / Libraries",
  "imgui": "Frameworks / Libraries",
  "node.js": "Frameworks / Libraries",
  "postgresql": "Systems / Technologies",
  "cmake": "Developer Tools",
  "git": "Developer Tools",
  "github": "Developer Tools",
  "linux": "Developer Tools",
  "aws": "Developer Tools",
  "vs code": "Developer Tools",
  "renderdoc": "Developer Tools",
  "docker": "Developer Tools",
  "github actions": "Developer Tools",
  "concurrency": "Systems / Technologies",
  "multithreading": "Systems / Technologies",
  "gpu programming": "Systems / Technologies",
  "systems programming": "Systems / Technologies",
  "edge-ai": "Systems / Technologies",
  "webrtc": "Systems / Technologies",
  "socket.io": "Systems / Technologies",
  "rest apis": "Systems / Technologies",
  "binary file formats": "Systems / Technologies",
};

const DEFAULT_CATEGORY = "Systems / Technologies";

function normalizeSkill(skill: string) {
  return skill.trim().toLowerCase();
}

export function getProjectTechTags(projects: ProjectWithTech[]) {
  const tags = new Map<string, string>();
  for (const skill of projects.flatMap((project) => project.tech || [])) {
    const trimmedSkill = skill.trim();
    const normalizedSkill = normalizeSkill(trimmedSkill);
    if (normalizedSkill && !tags.has(normalizedSkill)) {
      tags.set(normalizedSkill, trimmedSkill);
    }
  }
  return [...tags.values()];
}

export function getSkillsWithProjectTech(
  skills: SkillsByCategory,
  projects: ProjectWithTech[],
  excludedProjectTech: string[] = []
): SkillsByCategory {
  const combined = Object.fromEntries(
    Object.entries(skills).map(([category, items]) => [category, [...items]])
  ) as SkillsByCategory;

  const excluded = new Set(excludedProjectTech.map(normalizeSkill));

  for (const skill of getProjectTechTags(projects)) {
    const normalizedSkill = normalizeSkill(skill);
    if (excluded.has(normalizedSkill)) continue;

    const existingCategory = Object.entries(combined).find(([, items]) =>
      items.some((item) => normalizeSkill(item) === normalizedSkill)
    )?.[0];
    const category = existingCategory || CATEGORY_BY_TECH[normalizedSkill] || DEFAULT_CATEGORY;
    const categoryItems = (combined[category] ??= []);

    if (!categoryItems.some((item) => normalizeSkill(item) === normalizedSkill)) {
      categoryItems.push(skill);
    }
  }

  return combined;
}
