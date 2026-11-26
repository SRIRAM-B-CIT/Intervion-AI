export type RoundType =
  | "resume"
  | "aptitude"
  | "coding"
  | "hr"
  | "gd"
  | "memory-grid"
  | "pattern"
  | "agent-build"
  | "agent-debug";

export type InterviewMode =
  | "technical"
  | "hr"
  | "managerial"
  | "communication"
  | "behavioral";

export type CompanyIndustryCategory =
  | "IT Services"
  | "Product & Big Tech"
  | "Consulting / Big 4"
  | "Automotive R&D";

export interface InterviewRound {
  id: string;
  type: RoundType;
  roundName?: string;
  description?: string;
  evaluationAreas?: string[];
  applicability?: string;
  evidenceNote?: string;
  duration: number; // in minutes
  cutoff?: number; // percentage
  config?: {
    topics?: string[];
    questionCount?: number;
    topic?: string;
    memoryTimeSeconds?: number;
    patternCount?: number;
    templateId?: string;
    interviewMode?: InterviewMode;
  };
}

export interface CompanyRoleTrack {
  id: string;
  roleName: string;
  trackLabel?: string;
  focusSummary: string;
  workflow: InterviewRound[];
}

export interface Company {
  id: string;
  name: string;
  domain?: string;
  logo: string;
  industry?: string;
  industryCategory?: CompanyIndustryCategory;
  programOrTrack?: string;
  ctcRange?: string;
  description: string;
  evidenceCaveat?: string;
  confidence?: string;
  sourceUrl?: string;
  targetRole: string;
  workflow: InterviewRound[];
  roles?: CompanyRoleTrack[];
}
