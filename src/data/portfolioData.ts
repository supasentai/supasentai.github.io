import type { ProjectItem, StackItem } from '../types/portfolio';

export const PROFILE = {
  name: 'Liam Nguyen',
  handle: 'supasentai',
  title: 'Backend & Full-Stack Software Engineer',
  degree: 'Bachelor of Information Technology',
  email: 'dinhluong701@gmail.com',
  githubUrl: 'https://github.com/supasentai',
  linkedinUrl: 'https://linkedin.com/in/dinhluong701',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'inventory-kpi',
    title: 'InventoryKpiSystem',
    subtitle: '.NET 10 Clean Architecture API',
    description:
      'FIFO inventory costing and KPI monitoring service importing product and invoice files, computing stock value and inventory age, backed by EF Core, PostgreSQL, Serilog, Docker Compose, and automated tests.',
    repoUrl: 'https://github.com/supasentai/InventoryKpiSystem',
    ciPassing: true,
    tags: ['.NET 10', 'C#', 'EF Core', 'PostgreSQL', 'Docker', 'Swagger'],
    image: '/images/project-inventory.jpg',
    surface: 'image',
    span: 'wide',
  },
  {
    id: 'concert-booking',
    title: 'concert-ticket-booking-backend',
    subtitle: 'Multi-Role Ticketing API',
    description:
      'NestJS 11 backend with JWT/Passport RBAC for visitors, customers, and operators. Handles ticket categories, voucher pricing, booking lifecycle, operator analytics, Swagger docs, and Jest/Supertest suites.',
    repoUrl: 'https://github.com/supasentai/concert-ticket-booking-backend',
    highlights: [
      'Three-tier JWT & Passport role-based access control',
      'Voucher pricing, booking lifecycle, and operator dashboard APIs',
      'PostgreSQL 16 + Prisma 7.9 with Swagger docs and Jest/Supertest',
    ],
    tags: ['NestJS 11', 'TypeScript', 'Prisma', 'PostgreSQL', 'Docker', 'Jest'],
    surface: 'radial',
    span: 'narrow',
  },
  {
    id: 'support-cortex',
    title: 'support-cortex',
    subtitle: 'RAG AI Support Assistant',
    description:
      'Dockerized Python retrieval assistant that scrapes Help Center documentation into clean Markdown, indexes embeddings into OpenAI Vector Store, and runs automated daily knowledge synchronization.',
    repoUrl: 'https://github.com/supasentai/support-cortex',
    highlights: [
      'Automated Help Center scraper converting support docs to Markdown',
      'Scheduled daily indexing pipeline into OpenAI Vector Store',
      'Dockerized Python 3.12 retrieval assistant with clean env config',
    ],
    tags: ['Python 3.12', 'OpenAI Vector Store', 'RAG', 'Docker'],
    surface: 'dots',
    span: 'narrow',
  },
  {
    id: 'ecommerce-fullstack',
    title: 'E-commerce Full-Stack',
    subtitle: 'Modular NestJS API + Next.js Storefront',
    description:
      'Full-stack commerce platform pairing a Prisma/PostgreSQL NestJS REST API (JWT refresh token rotation, migrations, seed scripts) with a responsive Next.js and Tailwind CSS storefront deployed on Vercel.',
    repoUrl: 'https://github.com/supasentai/ecommerce-backend-api',
    secondaryRepoUrl: 'https://github.com/supasentai/ecommerce-frontend-nextjs',
    secondaryRepoLabel: 'Frontend Repo',
    demoUrl: 'https://ecommerce-frontend-nextjs-peach.vercel.app',
    ciPassing: true,
    tags: ['NestJS', 'Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Prisma'],
    image: '/images/project-ecommerce.jpg',
    surface: 'image',
    span: 'wide',
  },
  {
    id: 'clearframe',
    title: 'Clearframe (remove_c2pa)',
    subtitle: 'Zero-Dependency Binary Metadata Tool',
    description:
      'Browser-local binary parser running inside Web Workers under strict CSP (connect-src none) to strip C2PA metadata chunks from JPEG, PNG, and WebP containers without re-encoding image data.',
    repoUrl: 'https://github.com/supasentai/remove_c2pa',
    tags: ['JavaScript', 'Web Workers', 'Binary Parsing', 'CSP'],
    surface: 'clean',
    span: 'half',
  },
  {
    id: 'facebook-tools',
    title: 'facebook-tools',
    subtitle: 'Browser Workflow Automation Suite',
    description:
      'Collection of lightweight, open-source developer console scripts with MutationObserver filtering, safe randomized execution intervals, and clean CSV extraction workflows.',
    repoUrl: 'https://github.com/supasentai/facebook-tools',
    tags: ['JavaScript', 'DOM API', 'MutationObserver', 'CSV Export'],
    surface: 'clean',
    span: 'half',
  },
];

export const STACK_CATEGORIES = [
  'All',
  'Backend & APIs',
  'Data & Cloud',
  'Frontend',
  'AI & Testing',
] as const;

export type StackCategoryFilter = (typeof STACK_CATEGORIES)[number];

export const STACK_ITEMS: StackItem[] = [
  { name: 'C#', category: 'Backend & APIs', role: 'Primary backend language' },
  { name: '.NET 10', category: 'Backend & APIs', role: 'Minimal APIs & Clean Architecture' },
  { name: 'NestJS', category: 'Backend & APIs', role: 'Modular TypeScript APIs' },
  { name: 'Python', category: 'Backend & APIs', role: 'Automation, AI & data pipelines' },
  { name: 'EF Core', category: 'Backend & APIs', role: '.NET ORM & migrations' },
  { name: 'Prisma', category: 'Backend & APIs', role: 'Type-safe TypeScript ORM' },
  { name: 'Swagger / OpenAPI', category: 'Backend & APIs', role: 'API contracts & docs' },

  { name: 'PostgreSQL', category: 'Data & Cloud', role: 'Relational persistence' },
  { name: 'Docker', category: 'Data & Cloud', role: 'Containerization & Compose' },
  { name: 'AWS', category: 'Data & Cloud', role: 'Cloud infrastructure' },
  { name: 'GitHub Actions', category: 'Data & Cloud', role: 'Automated CI/CD pipelines' },
  { name: 'Git', category: 'Data & Cloud', role: 'Version control workflows' },

  { name: 'TypeScript', category: 'Frontend', role: 'Full-stack type safety' },
  { name: 'JavaScript', category: 'Frontend', role: 'Browser APIs & Workers' },
  { name: 'Next.js', category: 'Frontend', role: 'React storefront & routing' },
  { name: 'Tailwind CSS', category: 'Frontend', role: 'Utility-first styling' },
  { name: 'HTML5 / CSS', category: 'Frontend', role: 'Semantic web markup' },

  { name: 'PyTorch', category: 'AI & Testing', role: 'Deep learning models' },
  { name: 'scikit-learn', category: 'AI & Testing', role: 'Classical ML & analytics' },
  { name: 'Streamlit', category: 'AI & Testing', role: 'Interactive data apps' },
  { name: 'Jest & Supertest', category: 'AI & Testing', role: 'Unit & HTTP integration tests' },
  { name: 'Postman', category: 'AI & Testing', role: 'API verification' },
  { name: 'Figma', category: 'AI & Testing', role: 'Interface prototyping' },
];
