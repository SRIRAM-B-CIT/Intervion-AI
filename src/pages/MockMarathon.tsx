"use client";

import React, { useState } from 'react';
import {
  Search,
  ChevronRight,
  CheckCircle2,
  Upload,
  Brain,
  Code,
  MessageSquare,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  RefreshCcw,
  Layout,
  Zap,
  Users,
  Code2,
  Grid3x3,
  Shapes,
  Hammer,
  Bug,
  ArrowLeft,
  Clock,
  ExternalLink,
  Briefcase,
  Target,
  AlertCircle // <-- Added missing icons here
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppStore } from '../store/useStore';
import { useCmsStore, getActiveRoundContext, type Company, type CompanyIndustryCategory, type RoundType } from '../store/useCmsStore';
import CompanyLogo from '../components/CompanyLogo';
import ResumeAnalyzer from './ResumeAnalyzer';
import CodingLab from './CodingLab';
import HRInterview from './HRInterview';
import AptitudeTest from './AptitudeTest';
import GroupDiscussion from './GroupDiscussion';
import MemoryGridGame from '../components/cognitive/MemoryGridGame';
import PatternCompletionGame from '../components/cognitive/PatternCompletionGame';
import AgentProjectBuild from './AgentProjectBuild';
import AgentDebugChallenge from './AgentDebugChallenge';

// ==========================================
// BEAUTIFUL FEEDBACK COMPONENT
// ==========================================
const BeautifulFeedback = ({ rawText }: { rawText: string }) => {
  if (!rawText) return null;

  // Split feedback into blocks (This handles the "---" separation between Coding Lab questions)
  const blocks = rawText.split('---').filter(b => b.trim() !== '');

  // Safe bold text formatter
  const formatBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) =>
      i % 2 === 1 ? <strong key={i} className="font-black text-inherit">{part}</strong> : <span key={i}>{part}</span>
    );
  };

  return (
    <div className="space-y-8 w-full text-left mt-6">
      {blocks.map((block, index) => {
        const lines = block.split('\n').map(l => l.trim()).filter(l => l !== '');

        let title = '';
        let subtitle = '';
        let didSection: string[] = [];
        let expectedSection: string[] = [];
        let currentMode: 'did' | 'expected' | 'intro' = 'intro';

        lines.forEach(line => {
          // Identify headers
          if (line.startsWith('### ')) {
            title = line.replace('### ', '');
            return;
          }
          if (line.startsWith('**Score:')) {
            subtitle = line.replace(/\*\*/g, '');
            return;
          }

          if (line.toLowerCase().includes('what you did')) {
            currentMode = 'did';
            return;
          }
          if (line.toLowerCase().includes('what is expected')) {
            currentMode = 'expected';
            return;
          }

          // Clean up markdown bullet points
          const cleanLine = line.replace(/^[-*]\s*/, '');

          if (currentMode === 'did') didSection.push(cleanLine);
          else if (currentMode === 'expected') expectedSection.push(cleanLine);
          else if (!title && !line.includes('What You Did')) {
            title = cleanLine;
          }
        });

        return (
          <div key={index} className="bg-white rounded-[32px] border border-zinc-200 shadow-sm overflow-hidden">

            {/* Header (Title & Score) */}
            {(title || subtitle) && (
              <div className="bg-zinc-50 border-b border-zinc-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h4 className="font-black text-zinc-900 text-lg flex items-center gap-3">
                  <Code2 className="text-indigo-500" size={24} />
                  {title || `Review Section ${index + 1}`}
                </h4>
                {subtitle && (
                  <span className="bg-zinc-900 text-white px-4 py-2 rounded-xl text-xs font-bold tracking-widest uppercase shadow-sm">
                    {subtitle}
                  </span>
                )}
              </div>
            )}

            <div className="p-6 md:p-4 md:p-8 space-y-6">
              {/* RED BOX: Mistakes & Observations */}
              {didSection.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-[24px] p-6">
                  <h5 className="text-red-600 font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <AlertCircle size={16} /> What You Did
                  </h5>
                  <ul className="space-y-3">
                    {didSection.map((point, i) => (
                      <li key={i} className="text-sm text-red-900 flex items-start gap-3 leading-relaxed font-medium">
                        <span className="text-red-400 mt-0.5 shrink-0">•</span>
                        <span>{formatBoldText(point)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* GREEN BOX: Ideal Approach */}
              {expectedSection.length > 0 && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-[24px] p-6">
                  <h5 className="text-emerald-600 font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <CheckCircle2 size={16} /> What Is Expected
                  </h5>
                  <ul className="space-y-3">
                    {expectedSection.map((point, i) => (
                      <li key={i} className="text-sm text-emerald-900 flex items-start gap-3 leading-relaxed font-medium">
                        <span className="text-emerald-400 mt-0.5 shrink-0">•</span>
                        <span>{formatBoldText(point)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INDUSTRY_FILTERS: Array<"All" | CompanyIndustryCategory> = [
  "All",
  "IT Services",
  "Product & Big Tech",
  "Consulting / Big 4",
  "Automotive R&D",
];

function getRoundIcon(type: RoundType) {
  switch (type) {
    case 'resume': return Upload;
    case 'aptitude': return Brain;
    case 'memory-grid': return Grid3x3;
    case 'pattern': return Shapes;
    case 'agent-build': return Hammer;
    case 'agent-debug': return Bug;
    case 'coding': return Code;
    case 'hr': return MessageSquare;
    case 'gd': return Users;
    default: return Layout;
  }
}

function getRoundEngineLabel(type: RoundType): string {
  switch (type) {
    case 'resume': return 'Resume Screen';
    case 'aptitude': return 'Aptitude / Domain';
    case 'memory-grid': return 'Memory Grid (3×3)';
    case 'pattern': return 'Pattern Logic';
    case 'agent-build': return 'Agent Build';
    case 'agent-debug': return 'Agent Debug';
    case 'coding': return 'Coding Lab';
    case 'hr': return 'AI Interview';
    case 'gd': return 'Group Discussion';
    default: return type;
  }
}

// ==========================================
// MAIN MOCK MARATHON COMPONENT
// ==========================================
export default function MockMarathon() {
  const { companies } = useCmsStore();
  const { currentSession, startSession, nextRound, viewFeedback, resetSession } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<"All" | CompanyIndustryCategory>("All");
  const [pendingCompany, setPendingCompany] = useState<Company | null>(null);
  const [pendingRoleId, setPendingRoleId] = useState<string>('');

  const {
    company: selectedCompany,
    role: activeRole,
    workflow: activeWorkflow,
    currentRound,
  } = getActiveRoundContext(companies, currentSession);

  const filteredCompanies = companies.filter((c) => {
    const matchesIndustry =
      selectedIndustry === "All" || c.industryCategory === selectedIndustry;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return matchesIndustry;
    const roleMatch = (c.roles || []).some(
      (r) =>
        r.roleName.toLowerCase().includes(q) ||
        (r.trackLabel || '').toLowerCase().includes(q),
    );
    return (
      matchesIndustry &&
      (c.name.toLowerCase().includes(q) ||
        (c.industry || '').toLowerCase().includes(q) ||
        (c.programOrTrack || '').toLowerCase().includes(q) ||
        c.targetRole.toLowerCase().includes(q) ||
        roleMatch)
    );
  });

  const handleOpenCompany = (company: Company) => {
    setPendingCompany(company);
    setPendingRoleId(company.roles?.[0]?.id || '');
  };

  if (!currentSession && pendingCompany) {
    const availableRoles =
      pendingCompany.roles && pendingCompany.roles.length > 0
        ? pendingCompany.roles
        : [
            {
              id: 'default',
              roleName: pendingCompany.targetRole,
              trackLabel: pendingCompany.programOrTrack,
              focusSummary: pendingCompany.description,
              workflow: pendingCompany.workflow,
            },
          ];
    const activePreviewRole =
      availableRoles.find((r) => r.id === pendingRoleId) || availableRoles[0];

    return (
      <div className="max-w-5xl mx-auto space-y-8 pb-16">
        <button
          onClick={() => setPendingCompany(null)}
          className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all {companies.length} companies
        </button>

        {/* Company Banner */}
        <div className="bg-white border border-zinc-200 rounded-[32px] p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-zinc-50 border border-zinc-100 p-2.5 shrink-0">
              <CompanyLogo name={pendingCompany.name} logo={pendingCompany.logo} />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-zinc-900 tracking-tight">
                  {pendingCompany.name}
                </h1>
                {pendingCompany.industryCategory && (
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                    {pendingCompany.industryCategory}
                  </span>
                )}
                {pendingCompany.ctcRange && (
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                    {pendingCompany.ctcRange}
                  </span>
                )}
              </div>
              {pendingCompany.programOrTrack && (
                <p className="text-xs font-bold text-zinc-500">
                  Track / Program: <span className="text-zinc-800">{pendingCompany.programOrTrack}</span>
                </p>
              )}
              <p className="text-sm text-zinc-600 max-w-2xl leading-relaxed">
                {pendingCompany.description}
              </p>
            </div>
          </div>
          {pendingCompany.sourceUrl && (
            <a
              href={pendingCompany.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3.5 py-2 rounded-xl border border-indigo-100 shrink-0 self-start"
            >
              Official Source <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Role Selector */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-widest text-zinc-400">
            1. Choose Your Target Role ({availableRoles.length} available)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availableRoles.map((role) => {
              const isSelected = role.id === activePreviewRole.id;
              return (
                <button
                  key={role.id}
                  onClick={() => setPendingRoleId(role.id)}
                  className={cn(
                    "p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between gap-3",
                    isSelected
                      ? "bg-emerald-50/60 border-emerald-500 shadow-lg shadow-emerald-500/10"
                      : "bg-white border-zinc-200 hover:border-zinc-300",
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                        {role.trackLabel || "Fresher Role"}
                      </span>
                      <span className="text-[10px] font-black text-emerald-600">
                        {role.workflow.length} Rounds
                      </span>
                    </div>
                    <h3 className="font-black text-zinc-900 text-base leading-snug">
                      {role.roleName}
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">{role.focusSummary}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ordered Interview Process Preview */}
        <div className="bg-white border border-zinc-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-zinc-900 tracking-tight">
                2. Specific Selection Pipeline — {activePreviewRole.roleName}
              </h2>
              {pendingCompany.evidenceCaveat && (
                <p className="text-xs text-zinc-500 mt-1">{pendingCompany.evidenceCaveat}</p>
              )}
            </div>
            <button
              onClick={() => {
                startSession(pendingCompany.id, activePreviewRole.id, activePreviewRole.roleName);
                setPendingCompany(null);
              }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-7 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 inline-flex items-center justify-center gap-2 active:scale-95 transition-all shrink-0"
            >
              Launch Marathon <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {activePreviewRole.workflow.map((round, idx) => {
              const Icon = getRoundIcon(round.type);
              return (
                <div
                  key={round.id}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-emerald-600 font-black shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                          Round 0{idx + 1}
                        </span>
                        <h4 className="font-black text-zinc-900 text-sm">
                          {round.roundName || getRoundEngineLabel(round.type)}
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                          {getRoundEngineLabel(round.type)}
                        </span>
                      </div>
                      {round.evaluationAreas && round.evaluationAreas.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {round.evaluationAreas.map((area) => (
                            <span
                              key={area}
                              className="text-[11px] font-medium px-2 py-0.5 rounded-lg bg-white border border-zinc-200 text-zinc-600"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold text-zinc-500 shrink-0 pl-14 sm:pl-0">
                    <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-zinc-200">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      {round.duration} min
                    </span>
                    {round.cutoff && (
                      <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-zinc-200 text-emerald-700">
                        <Target className="w-3.5 h-3.5 text-emerald-500" />
                        {round.cutoff}% cutoff
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (!currentSession) {
    return (
      <div className="max-w-6xl mx-auto space-y-8 pb-16">
        <div className="text-center">
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight">Select Your Target Company</h1>
          <p className="text-zinc-500 mt-2 font-medium">
            Choose from {companies.length} companies with role-specific fresher interview pipelines.
          </p>
        </div>

        <div className="space-y-5">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search company, role, or track (e.g. TCS Prime, Zoho QA, Qualcomm Embedded)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-zinc-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all text-base shadow-sm font-medium outline-none bg-white"
            />
          </div>

          {/* Industry Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {INDUSTRY_FILTERS.map((cat) => {
              const count =
                cat === "All"
                  ? companies.length
                  : companies.filter((c) => c.industryCategory === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedIndustry(cat)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border transition-all",
                    selectedIndustry === cat
                      ? "bg-zinc-900 text-white border-zinc-900 shadow-sm"
                      : "bg-white text-zinc-600 border-zinc-200 hover:border-emerald-500",
                  )}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => (
              <motion.button
                key={company.id}
                whileHover={{ y: -4 }}
                onClick={() => handleOpenCompany(company)}
                className="bg-white p-6 rounded-[28px] border border-zinc-200 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all text-left group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Building2 className="w-20 h-20" />
                  </div>
                  <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-50 p-2.5 group-hover:bg-emerald-50 transition-colors border border-zinc-100 shrink-0">
                      <CompanyLogo name={company.name} logo={company.logo} />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {company.industryCategory && (
                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                          {company.industryCategory}
                        </span>
                      )}
                      {company.ctcRange && (
                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          {company.ctcRange}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-zinc-900 mb-1 relative z-10 tracking-tight">
                    {company.name}
                  </h3>
                  {company.programOrTrack && (
                    <p className="text-[11px] font-bold text-indigo-600 mb-2 relative z-10">
                      {company.programOrTrack}
                    </p>
                  )}
                  <p className="text-xs text-zinc-500 line-clamp-2 mb-4 relative z-10 leading-relaxed">
                    {company.description}
                  </p>
                </div>

                <div className="space-y-3 relative z-10 pt-2 border-t border-zinc-100">
                  <div className="flex flex-wrap gap-1.5">
                    {(company.roles || [{ id: 'default', roleName: company.targetRole }]).slice(0, 3).map((r) => (
                      <span
                        key={r.id}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-50 border border-zinc-200 text-zinc-600 truncate max-w-[145px]"
                      >
                        {r.roleName}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-emerald-600 font-black text-xs uppercase tracking-widest">
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5" />
                      {(company.roles?.length || 1)} {(company.roles?.length || 1) === 1 ? 'Role' : 'Roles'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      Select Role <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (currentSession.isTerminated) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-8 py-20">
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto border-4 border-red-100">
          <AlertTriangle className="w-12 h-12 text-red-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-zinc-900 tracking-tight">Marathon Terminated</h2>
          <p className="text-zinc-500 font-medium">Multiple security violations detected. Your session has been automatically closed for integrity reasons.</p>
        </div>
        <button
          onClick={resetSession}
          className="bg-zinc-900 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/10 active:scale-95"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const renderRoundContent = () => {
    if (currentSession.isRoundSubmitted && !currentSession.isFeedbackViewed) {
      return (
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[40px] border border-zinc-200 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-zinc-900 tracking-tight">Round Review</h3>
                  <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mt-1">
                    {currentRound?.roundName || 'AI-Generated Feedback'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-emerald-600">{currentSession.scores[currentSession.currentRoundIndex]}%</p>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Score</p>
              </div>
            </div>

            {/* This is where the Beautiful Feedback Component is used */}
            <div className="bg-zinc-50/80 p-4 md:p-8 rounded-[32px] border border-zinc-100 shadow-inner">
              <BeautifulFeedback rawText={currentSession.roundFeedback || ''} />
            </div>

            <button
              onClick={viewFeedback}
              className="w-full bg-zinc-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 shadow-xl shadow-zinc-900/10 active:scale-95"
            >
              Proceed to Next Round
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      );
    }

    if (currentSession.isRoundSubmitted && currentSession.isFeedbackViewed) {
      const isLastRound = currentSession.currentRoundIndex === activeWorkflow.length - 1;

      if (isLastRound) {
        return (
          <div className="max-w-2xl mx-auto text-center space-y-8 py-20">
            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-100">
              <CheckCircle2 className="w-12 h-12 text-emerald-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-zinc-900 tracking-tight">Marathon Completed!</h2>
              <p className="text-zinc-500 font-medium">
                Congratulations! You've successfully navigated all rounds for {selectedCompany?.name} ({activeRole?.roleName || currentSession.selectedRoleName || selectedCompany?.targetRole}).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Avg Score</p>
                <p className="text-3xl font-black text-emerald-600">
                  {Math.round(Object.values(currentSession.scores).reduce((a, b) => a + b, 0) / Object.values(currentSession.scores).length)}%
                </p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Rounds</p>
                <p className="text-3xl font-black text-zinc-900">{activeWorkflow.length}</p>
              </div>
            </div>
            <button
              onClick={resetSession}
              className="bg-zinc-900 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-900/10 active:scale-95"
            >
              Finish & Exit
            </button>
          </div>
        );
      }

      const upcomingRound = activeWorkflow[currentSession.currentRoundIndex + 1];
      return (
        <div className="text-center py-20 space-y-6">
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-100">
            <RefreshCcw className="w-10 h-10 text-emerald-600" />
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-zinc-900 tracking-tight">Ready for the next round?</h3>
            <p className="text-zinc-500 font-medium text-lg">
              Next up: <span className="font-bold text-emerald-600 uppercase tracking-widest">{upcomingRound?.roundName || upcomingRound?.type}</span>
            </p>
            {upcomingRound?.description && (
              <p className="text-xs text-zinc-400 font-medium max-w-md mx-auto">Focus: {upcomingRound.description}</p>
            )}
          </div>
          <button
            onClick={nextRound}
            className="bg-emerald-500 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
          >
            Start Next Round
          </button>
        </div>
      );
    }

    // Render current round content
    switch (currentRound?.type) {
      case 'resume': return <ResumeAnalyzer />;
      case 'coding': return <CodingLab />;
      case 'hr': return <HRInterview />;
      case 'aptitude': return <AptitudeTest />;
      case 'gd': return <GroupDiscussion />;
      case 'memory-grid': return <MemoryGridGame />;
      case 'pattern': return <PatternCompletionGame />;
      case 'agent-build': return <AgentProjectBuild />;
      case 'agent-debug': return <AgentDebugChallenge />;

      default:
        return (
          <div className="text-center py-20">
            <Layout className="w-16 h-16 text-zinc-300 mx-auto mb-6" />
            <h3 className="text-2xl font-black text-zinc-900 tracking-tight">Round Not Implemented</h3>
            <p className="text-zinc-500 mt-2 font-medium">This round type ({currentRound?.type}) is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20 p-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white border border-zinc-200 p-2.5 shadow-sm shrink-0">
            <CompanyLogo name={selectedCompany?.name || 'Company'} logo={selectedCompany?.logo || ''} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-zinc-900 tracking-tight">{selectedCompany?.name} Marathon</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                {activeRole?.roleName || currentSession.selectedRoleName || selectedCompany?.targetRole}
              </p>
              {currentRound?.roundName && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                  Stage: {currentRound.roundName}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {currentSession.warnings > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl border border-red-100 animate-pulse">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Warning {currentSession.warnings}/3</span>
            </div>
          )}
          <button
            onClick={() => {
              if (confirm('Are you sure you want to quit? Your progress will be reset.')) {
                resetSession();
              }
            }}
            className="px-6 py-3 bg-zinc-100 text-zinc-500 rounded-2xl hover:bg-red-50 hover:text-red-600 font-black text-[10px] uppercase tracking-widest transition-colors"
          >
            Quit Session
          </button>
        </div>
      </div>

      {/* Stepper */}
      <div className="relative px-4 md:px-10">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-zinc-100 -translate-y-1/2 rounded-full" />
        <div className="relative flex justify-between">
          {activeWorkflow.map((round, idx) => {
            const isCompleted = currentSession.currentRoundIndex > idx;
            const isActive = currentSession.currentRoundIndex === idx;
            const Icon = getRoundIcon(round.type);

            return (
              <div key={round.id} className="flex flex-col items-center gap-3 bg-[#f8fafc] px-2 md:px-3">
                <div className={cn(
                  "w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center border-[3px] transition-all relative z-10",
                  isCompleted ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20" :
                    isActive ? "bg-white border-emerald-500 text-emerald-600 shadow-xl shadow-emerald-500/20 scale-110" :
                      "bg-white border-zinc-200 text-zinc-300"
                )}>
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5 md:w-6 md:h-6" />}
                </div>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-wider hidden md:block text-center max-w-[110px] line-clamp-2",
                  isActive ? "text-emerald-600" : isCompleted ? "text-zinc-900" : "text-zinc-300"
                )}>
                  {round.roundName || round.type}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white border border-zinc-200 shadow-sm p-2 md:p-4 md:p-8 rounded-3xl md:rounded-[40px] min-h-[600px] relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentSession.currentRoundIndex}-${currentSession.isRoundSubmitted}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderRoundContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Building2(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  );
}