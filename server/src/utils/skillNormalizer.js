/**
 * Skill Normalizer and Canonical Mapping Service
 * Handles lowercase normalization, whitespace trimming, and synonym/alias dictionary mapping.
 */

const SKILL_ALIASES = {
  // Programming Languages & Runtimes
  'js': 'javascript',
  'javascript': 'javascript',
  'vanilla js': 'javascript',
  'vanillajs': 'javascript',
  'ecmascript': 'javascript',
  'ts': 'typescript',
  'typescript': 'typescript',
  'py': 'python',
  'python': 'python',
  'python3': 'python',
  'node': 'node.js',
  'nodejs': 'node.js',
  'node.js': 'node.js',
  'c++': 'c++',
  'cpp': 'c++',
  'cplusplus': 'c++',
  'c#': 'c#',
  'cs': 'c#',
  'csharp': 'c#',
  'golang': 'go',
  'go': 'go',
  'go lang': 'go',
  'java': 'java',
  'ruby': 'ruby',
  'php': 'php',
  'rust': 'rust',
  'swift': 'swift',
  'kotlin': 'kotlin',
  'dart': 'dart',

  // Frontend Libraries & Frameworks
  'react': 'react',
  'reactjs': 'react',
  'react.js': 'react',
  'react native': 'react native',
  'reactnative': 'react native',
  'next': 'next.js',
  'nextjs': 'next.js',
  'next.js': 'next.js',
  'vue': 'vue.js',
  'vuejs': 'vue.js',
  'vue.js': 'vue.js',
  'angular': 'angular',
  'angularjs': 'angular',
  'html': 'html',
  'html5': 'html',
  'css': 'css',
  'css3': 'css',
  'tailwind': 'tailwind css',
  'tailwindcss': 'tailwind css',
  'tailwind css': 'tailwind css',
  'bootstrap': 'bootstrap',
  'redux': 'redux',
  'sass': 'sass',
  'scss': 'sass',

  // Backend Frameworks
  'express': 'express.js',
  'expressjs': 'express.js',
  'express.js': 'express.js',
  'django': 'django',
  'flask': 'flask',
  'fastapi': 'fastapi',
  'spring': 'spring boot',
  'springboot': 'spring boot',
  'spring boot': 'spring boot',
  'nest': 'nest.js',
  'nestjs': 'nest.js',
  'nest.js': 'nest.js',
  'rails': 'ruby on rails',
  'ruby on rails': 'ruby on rails',

  // Databases & ORMs
  'mongo': 'mongodb',
  'mongodb': 'mongodb',
  'postgres': 'postgresql',
  'postgresql': 'postgresql',
  'psql': 'postgresql',
  'mysql': 'mysql',
  'sqlite': 'sqlite',
  'redis': 'redis',
  'mongoose': 'mongoose',
  'prisma': 'prisma',
  'sql': 'sql',
  'nosql': 'nosql',

  // Cloud & DevOps
  'aws': 'aws',
  'amazon web services': 'aws',
  'gcp': 'gcp',
  'google cloud': 'gcp',
  'google cloud platform': 'gcp',
  'azure': 'azure',
  'microsoft azure': 'azure',
  'docker': 'docker',
  'containerization': 'docker',
  'k8s': 'kubernetes',
  'kubernetes': 'kubernetes',
  'ci/cd': 'cicd',
  'cicd': 'cicd',
  'git': 'git',
  'github': 'git',
  'gitlab': 'git',
  'linux': 'linux',

  // AI / ML / Data Science
  'ai': 'artificial intelligence',
  'artificial intelligence': 'artificial intelligence',
  'ml': 'machine learning',
  'machine learning': 'machine learning',
  'dl': 'deep learning',
  'deep learning': 'deep learning',
  'nlp': 'nlp',
  'natural language processing': 'nlp',
  'cv': 'computer vision',
  'computer vision': 'computer vision',
  'pandas': 'pandas',
  'numpy': 'numpy',
  'tensorflow': 'tensorflow',
  'tf': 'tensorflow',
  'pytorch': 'pytorch',
  'scikit-learn': 'scikit-learn',
  'sklearn': 'scikit-learn',
  'data analysis': 'data analysis',
  'powerbi': 'power bi',
  'power bi': 'power bi',
  'tableau': 'tableau',

  // Architecture & APIs
  'rest': 'rest api',
  'rest api': 'rest api',
  'restful api': 'rest api',
  'restful': 'rest api',
  'apis': 'rest api',
  'api': 'rest api',
  'graphql': 'graphql',
  'grpc': 'grpc',
  'microservices': 'microservices',
  'websockets': 'websockets',

  // Design & Others
  'figma': 'ui/ux',
  'ui/ux': 'ui/ux',
  'ui design': 'ui/ux',
  'ux design': 'ui/ux',
  'wireframing': 'ui/ux',
  'testing': 'testing',
  'jest': 'jest',
  'cypress': 'cypress',
  'agile': 'agile',
  'scrum': 'scrum'
};

/**
 * Normalizes a single skill string:
 * - converts to lowercase
 * - strips surrounding whitespace
 * - maps known aliases
 * @param {string} skill
 * @returns {string} canonical skill name
 */
export function normalizeSkill(skill) {
  if (!skill || typeof skill !== 'string') return '';
  const cleaned = skill
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' '); // collapse multiple spaces

  if (SKILL_ALIASES[cleaned]) {
    return SKILL_ALIASES[cleaned];
  }

  // Handle minor hyphen / dot variations if exact not matched
  const noPunctuation = cleaned.replace(/[.-]/g, '');
  if (SKILL_ALIASES[noPunctuation]) {
    return SKILL_ALIASES[noPunctuation];
  }

  return cleaned;
}

/**
 * Normalizes an array of skills and removes duplicates.
 * @param {string[]} skills
 * @returns {string[]} unique array of canonical skill names
 */
export function normalizeSkillList(skills = []) {
  if (!Array.isArray(skills)) return [];
  const normalized = skills
    .map(s => normalizeSkill(s))
    .filter(s => s.length > 0);
  return Array.from(new Set(normalized));
}

/**
 * Normalizes interest or domain keywords
 * @param {string} keyword
 * @returns {string}
 */
export function normalizeKeyword(keyword) {
  if (!keyword || typeof keyword !== 'string') return '';
  return keyword.toLowerCase().trim().replace(/[-_/]/g, ' ');
}

export default {
  normalizeSkill,
  normalizeSkillList,
  normalizeKeyword,
  SKILL_ALIASES
};
