import { create } from 'zustand';
import { DATASET_COMPANIES } from '../data/companySelectionData';
import type {
  RoundType,
  InterviewMode,
  InterviewRound,
  CompanyRoleTrack,
  CompanyIndustryCategory,
  Company,
} from '../types/company';

export type {
  RoundType,
  InterviewMode,
  InterviewRound,
  CompanyRoleTrack,
  CompanyIndustryCategory,
  Company,
};

export interface AptitudeQuestion {
  id: string;
  qn: string;
  question: string;
  options: string[];
  answer: string;
  topic: string;
}

export interface CodingQuestion {
  id: string;
  companyId: string;
  title: string;
  problemStatement: string;
  boilerplate: string;
}

export function getActiveRoundContext(
  companies: Company[],
  session: { companyId?: string; selectedRoleId?: string; currentRoundIndex?: number } | null | undefined,
) {
  const company = companies.find((c) => c.id === session?.companyId);
  const role =
    company?.roles?.find((r) => r.id === session?.selectedRoleId) ||
    company?.roles?.[0];
  const workflow = role?.workflow || company?.workflow || [];
  const currentRound = workflow[session?.currentRoundIndex || 0];
  return { company, role, workflow, currentRound };
}

interface CmsState {
  companies: Company[];
  globalAptitudeBank: AptitudeQuestion[];
  codingBank: CodingQuestion[];
  addCompany: (company: Omit<Company, 'id'>) => void;
  updateCompany: (id: string, company: Partial<Company>) => void;
  deleteCompany: (id: string) => void;
  setGlobalAptitudeBank: (questions: AptitudeQuestion[]) => void;
  addCodingQuestion: (question: Omit<CodingQuestion, 'id'>) => void;
  deleteCodingQuestion: (id: string) => void;
}

export const useCmsStore = create<CmsState>((set) => ({
  companies: DATASET_COMPANIES,
  globalAptitudeBank: [],
  codingBank: [
    {
      id: 'c1',
      companyId: 'google',
      title: 'Two Sum',
      problemStatement: 'Find two numbers that add up to target.',
      boilerplate: 'function twoSum(nums, target) {\n  // your code here\n}',
    },
  ],
  addCompany: (company) =>
    set((state) => ({
      companies: [
        ...state.companies,
        { ...company, id: Math.random().toString(36).substr(2, 9) },
      ],
    })),
  updateCompany: (id, company) =>
    set((state) => ({
      companies: state.companies.map((c) => (c.id === id ? { ...c, ...company } : c)),
    })),
  deleteCompany: (id) =>
    set((state) => ({
      companies: state.companies.filter((c) => c.id !== id),
      codingBank: state.codingBank.filter((q) => q.companyId !== id),
    })),
  setGlobalAptitudeBank: (questions) => set({ globalAptitudeBank: questions }),
  addCodingQuestion: (question) =>
    set((state) => ({
      codingBank: [
        ...state.codingBank,
        { ...question, id: Math.random().toString(36).substr(2, 9) },
      ],
    })),
  deleteCodingQuestion: (id) =>
    set((state) => ({
      codingBank: state.codingBank.filter((q) => q.id !== id),
    })),
}));
