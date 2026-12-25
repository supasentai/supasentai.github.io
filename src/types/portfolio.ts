export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  dayOfWeek: number;
}

export interface ContributionWeek {
  weekIndex: number;
  days: ContributionDay[];
}

export interface StreakInfo {
  current: number;
  currentStart: string;
  currentEnd: string;
  longest: number;
  longestStart: string;
  longestEnd: string;
}

export interface ContributionSummary {
  totalContributions: number;
  publicCommits: number;
  privateContributions: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  repositories: number;
  activeDays: number;
  peakDay: {
    date: string;
    count: number;
  };
  streak: StreakInfo;
}

export interface ContributionDataset {
  generatedAt: string;
  username: string;
  name: string;
  summary: ContributionSummary;
  weeks: ContributionWeek[];
}

export type CameraPreset = 'isometric' | 'streak' | 'street' | 'top';
export type CityPalette = 'night' | 'ember' | 'green';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  repoUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
  demoUrl?: string;
  ciPassing?: boolean;
  highlights?: string[];
  tags: string[];
  image?: string;
  surface: 'image' | 'radial' | 'dots' | 'clean';
  span: 'wide' | 'narrow' | 'half';
}

export interface StackItem {
  name: string;
  category: 'Backend & APIs' | 'Data & Cloud' | 'Frontend' | 'AI & Testing';
  role: string;
}
