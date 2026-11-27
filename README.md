# Intervion AI

**Intervion AI** is an AI-powered, company-specific placement preparation and mock interview platform designed to simulate real-world fresher and campus hiring pipelines from start to finish. Built with React, TypeScript, Express, MediaPipe, Sarvam AI, Groq/Gemini LLMs, and Capacitor (Android), it combines recruiter-accurate multi-round workflows with adaptive interviewing, real-time facial & body-language coaching, multi-file agentic development & debugging labs, and multilingual voice interaction.

---

## Table of Contents

- [What Intervion AI Does](#what-intervion-ai-does)
- [Collected Company & Question Bank Datasets](#collected-company--question-bank-datasets)
- [Agent Dev Build & Agent Debug Rounds](#agent-dev-build--agent-debug-rounds)
- [How Dynamic & Adaptive Interviewing Works](#how-dynamic--adaptive-interviewing-works)
- [Round-by-Round Features](#round-by-round-features)
- [Multilingual Voice Pipeline](#multilingual-voice-pipeline)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)

---

## What Intervion AI Does

Most interview prep tools offer static flashcards or generic chatbots. **Intervion AI** models the complete hiring funnel of major campus and fresher recruiters—adapting the **exact sequence of rounds**, **role tracks**, **evaluation areas**, and **historical interview questions (PYQs)** to the company and role you select:

1. **Marathon Mode (`/mock-marathon`)**: Pick any of **24 companies** and **97 role tracks**, then progress sequentially through that recruiter's real selection rounds.
2. **Standalone Practice Mode**: Jump directly into any module (Aptitude, Coding Lab, Agent Dev Build, Agent Debug, Memory Grid, Pattern Logic, Group Discussion, or HR Interview) from the sidebar and choose your challenge.
3. **Dynamic Coaching & Weighted Scoring**: Evaluations combine automated test pass rates, adaptive answer scoring, and webcam presence telemetry.
4. **Manual Review Gate**: After every completed round, inspect detailed **"What You Did"** and **"What Is Expected"** feedback before clicking **Proceed to Next Round**.

---

## Collected Company & Question Bank Datasets

Intervion AI stores two curated datasets inside `assets/` and compiles them into typed TypeScript modules:

### 1. Company Selection & Role Pipeline Dataset
- **Source**: `assets/Intervion_Company_Fresher_Selection_Dataset_2026_FIXED.xlsx` → `src/data/companySelectionData.ts`
- **Coverage**: **24 companies** across 4 industry categories:
  - **IT Services (9)**: TCS (Ninja / Digital / Prime), Infosys (SE / DSE / SP), Wipro (Elite / Turbo), HCLTech, Accenture, Cognizant (GenC / GenC Next), Capgemini, Tech Mahindra, LTIMindtree
  - **Product, Enterprise & Big Tech (10)**: IBM, Zoho, Freshworks, PayPal, Amazon, Google, Microsoft, Oracle, Cisco, Qualcomm
  - **Consulting / Big 4 (4)**: Deloitte, EY, KPMG, PwC
  - **Automotive R&D (1)**: Renault Nissan Technology & Business Centre India (RNTBCI)
- **Granularity**: **97 role-specific round definitions**, including target role names, program tracks, CTC ranges, round durations, cutoff scores, evaluation focus areas, `templateId` bindings for practical build/debug rounds, and company logos (`src/components/CompanyLogo.tsx`). Admins can customize workflows via **Admin CMS** (`src/pages/AdminCMS.tsx`).

### 2. Historical & Practice Question Bank
- **Source**: `assets/Intervion_24_Company_Historical_Interview_Question_Bank_2026.xlsx` → `src/data/companyQuestionBank.ts`
- **Coverage**: **367 question records** mapped across all **24 companies**, bucketed by round type:
  - **Technical (`technical`)**: 189 records
  - **Coding & DSA (`coding`)**: 87 records
  - **HR & Behavioral (`hr`)**: 68 records
  - **Aptitude (`aptitude`)**: 23 records
- **Evidence-Tier Transparency**: Every question carries an explicit evidence classification (`evidenceBadge`, `evidenceRank`, and `sourceUrl`):
  1. **`Candidate-Reported`** (80 records, Rank 1 — highest priority)
  2. **`Public Roundup`** (166 records, Rank 2)
  3. **`Role-Aligned Practice`** (121 records, Rank 3 fallback — labeled as practice material and never misattributed as a historically asked question)
- **Round Filtering**: Technical interviews pull strictly from `technical` records while HR/Managerial stages pull from `hr` records.

---

## Agent Dev Build & Agent Debug Rounds

Both **Agent Project Build** (`/agent-build`, `src/pages/AgentProjectBuild.tsx`) and **Agent Debugging Challenge** (`/agent-debug`, `src/pages/AgentDebugChallenge.tsx`) simulate hands-on LLD machine coding and production debugging rounds using an in-browser multi-file Monaco IDE, automated CommonJS test sandbox, and AI Engineering Co-Pilot / Debug Mentor (`src/services/agentDevService.ts`).

### Pre-Editor Task Instruction Briefing
Before opening the code editor or starting the countdown timer, candidates always land on a dedicated **Task Briefing** screen containing:
- **Company, Role & PYQ Context**: Shows the active recruiter, role track, round cutoff/duration, and IT-company PYQ pattern.
- **Step-by-Step Task Instructions**: Clear numbered workflow explaining which files to edit, what invariants to satisfy, how to run `tests.js`, and how to use the AI assistant.
- **API Contract / Defect Preview**: Full functional specification (`requirementsMd`) for Build rounds, or the reported production symptoms (`bugs`) for Debug rounds.
- **Standalone Challenge Switcher**: When launched outside a Marathon session, candidates can select any company/PYQ task directly from the briefing screen before clicking **Start Task & Open Editor** (and can return to **Task Brief** anytime inside the workspace).

### Round-Matched IT Company PYQ Task Banks

#### Agent Project Build (`src/data/projectTemplates.ts`)
Starter files ship as realistic scaffolds with `TODO` contracts and failing initial assertions so candidates implement the solution from requirements:

| Template ID | Project Task | Matched Companies / Rounds |
| :--- | :--- | :--- |
| `zoho-ticket-reservation` | Railway Ticket Reservation & Waitlist Engine | Zoho (MTS Round 3 LLD PYQ), Freshworks (SE LLD Build) |
| `enterprise-ttl-cache` | In-Memory TTL LRU Cache Engine | TCS Prime, Infosys Specialist Programmer, IBM Software Developer |
| `rate-limiter-token-bucket` | In-Memory Rate Limiter (Token Bucket) | PayPal Backend / Full-Stack (API Throttling & Burst Control) |
| `pub-sub-event-broker` | Event-Driven Pub/Sub Broker with Wildcards | Google SWE, Microsoft SWE, Amazon SDE I (LLD / Build) |
| `expense-split-ledger` | Group Expense Splitter & Debt Simplifier | Standalone Product LLD Machine Coding Practice |

#### Agent Debugging Challenge (`src/data/buggyProjects.ts`)
Each scenario contains multi-symptom production bugs, diagnostic hints, a `README` architecture brief, project-specific Debug Mentor quick prompts, and an automated regression suite:

| Project ID | Debugging Scenario | Matched Companies / Rounds |
| :--- | :--- | :--- |
| `debug-payroll-tax-engine` | Enterprise Payroll & Tax Slab Engine | Wipro Turbo, Accenture App Dev, Cognizant GenC Next |
| `debug-sla-ticket-engine` | Support Ticket SLA & State Transition Engine | Zoho QA/Support, Freshworks QA/Support, Oracle Cloud |
| `debug-ecommerce-cart` | E-Commerce Shopping Cart & Discount Engine | Amazon SDE I (Work-Style & Debugging Simulation) |
| `debug-async-job-queue` | Async Background Job Worker Queue | Google SRE, Amazon CSA, IBM Technical Support |
| `debug-telemetry-ring-buffer` | Circular Telemetry & Packet Ring Buffer | Cisco Systems/Net, Qualcomm Embedded, RNTBCI Automotive Embedded |

---

## How Dynamic & Adaptive Interviewing Works

### 1. Answer-Driven Conversation & Automatic Round Progression (`src/pages/HRInterview.tsx`)
Instead of asking a fixed script regardless of your answers, the Technical/Managerial/HR interviewer runs a structured evaluation loop on every turn:
- **Turn-by-Turn Evaluation**: Evaluates your latest answer (`0–100`) for technical/behavioral accuracy, clarity, concrete examples, and role relevance using `<eval score="..." action="..." />` and `<reply>...</reply>`.
- **Adaptive Branching Actions**:
  - **`follow_up`**: Probes deeper (max 1 follow-up per topic) when an answer is vague or misses a key detail.
  - **`next_question`**: Acknowledges your answer and transitions to the next ranked company question.
  - **`conclude`**: Automatically wraps up and generates feedback once all queued questions are covered, after ≥ 3 turns with consistently strong (`>= 88`) or insufficient (`< 45`) scores, or when remaining time drops below `75s`.
- **Weighted Scoring**: Final interview score blends **80%** turn answer quality + **20%** live presence/posture telemetry.

### 2. Real-Time Facial Analysis & Behavioral Coaching (`src/services/faceLandmarkerService.ts`)
During camera-enabled Technical, Managerial, and HR interviews, **MediaPipe FaceLandmarker** (`@mediapipe/tasks-vision`) processes webcam frames locally in the browser (~2.5 FPS) with zero external video uploads:
- **Eye Contact Tracking (`eyeContactOk`)**: Monitors head yaw/pitch and gaze orientation toward the camera.
- **Posture Alignment (`postureStraight`)**: Checks shoulder/head tilt and horizontal centering.
- **Smile & Warm Expression (`isSmiling`)**: Measures mouth-corner elevation and coaches natural warmth.
- **AI Prompt Awareness**: Live behavioral metrics and session averages are passed to the interviewer context and final round review.

---

## Round-by-Round Features

| Round / Module | Route | Key Capabilities |
| :--- | :--- | :--- |
| **Interview Marathon Hub** | `/mock-marathon` | Browse all 24 companies by industry, search recruiters/roles, view exact multi-round pipelines, and advance manually after reviewing feedback. |
| **Resume Analyzer (ATS)** | `/resume` | Upload resumes for ATS keyword parsing, role-fit gap analysis, formatting diagnostics, and targeted improvement recommendations. |
| **Aptitude & Reasoning Test** | `/aptitude` | Timed MCQ round covering numerical, verbal, and logical topics tailored to the active company/track and seeded with company aptitude questions. |
| **3×3 Memory Grid** | `/memory-grid` | 15-second timed visual-spatial memorization & pattern recall game simulating cognitive hiring assessments (e.g., IBM, Accenture). |
| **Pattern Completion** | `/patterns` | Raven's-style 3×3 matrix and inductive/deductive visual reasoning puzzles with difficulty progression. |
| **Coding Lab + Advice Mentor** | `/coding` | Monaco Editor supporting **JavaScript, Python, C++, and Java** with live sample & hidden test execution (`server/index.ts`), company coding prompts, and a post-submission **AI Optimization Mentor**. |
| **Agent Project Build** | `/agent-build` | Pre-editor Task Briefing + multi-file Monaco IDE + async CommonJS test runner + AI Co-Pilot matched to company LLD/Build PYQs. |
| **Agent Debugging Challenge** | `/agent-debug` | Pre-editor Incident Briefing + multi-file buggy projects + defect checklist + live regression tests + Socratic Debug Mentor matched to company Debug PYQs. |
| **Multi-Person GD Room** | `/group-discussion` | Multi-participant AI Group Discussion featuring distinct AI peers (**Priya** and **Rahul**) with realistic turn-taking, voice I/O, and group dynamics scoring. |
| **Technical / Managerial / HR Interview** | `/hr` | Mode-aware adaptive interviewer backed by the 367-record company question bank, live MediaPipe coaching, turn-by-turn scoring, and multilingual voice interaction. |
| **Admin Analytics & CMS** | `/admin`, `/admin/cms` | Placement readiness analytics across students and custom round/company workflow management. |

---

## Multilingual Voice Pipeline

Both the **Group Discussion Room** (`/group-discussion`) and **HR / Technical Interviews** (`/hr`) support real-time voice input (Speech-to-Text) and neural voice playback (Text-to-Speech) across **5 languages** (`src/types/language.ts`):

- **English** (`en`)
- **Hindi — हिन्दी** (`hi-IN`)
- **Tamil — தமிழ்** (`ta-IN`)
- **Telugu — తెలుగు** (`te-IN`)
- **Malayalam — മലയാളം** (`ml-IN`)

**Voice Routing (`src/services/ttsService.ts`, `src/services/sarvamService.ts`, `server/index.ts`)**:
- Primary neural TTS & STT via **Sarvam AI** (`bulbul:v3` via `/api/sarvam/tts` and `/api/sarvam/stt`).
- Automatic fallback to **Web Speech API** (`window.speechSynthesis`) in browsers and **Capacitor Text-to-Speech / Speech Recognition** on Android builds.

---

## Project Structure

```text
├── api/                     # Serverless API handlers (coding execution, Sarvam TTS/STT)
├── assets/                  # Source Excel datasets, app icons, splash assets
├── server/                  # Express 4 backend & Vite dev middleware (server/index.ts)
├── src/
│   ├── components/          # Shared UI, DashboardLayout, CompanyLogo, CodingAgentPanel, cognitive games
│   ├── data/                # Typed datasets: companySelectionData, companyQuestionBank, projectTemplates, buggyProjects, codingProblemBank
│   ├── pages/               # Route views (MockMarathon, AgentProjectBuild, AgentDebugChallenge, CodingLab, HRInterview, etc.)
│   ├── services/            # AI & hardware services (agentDevService, geminiService, codingAgentService, sarvamService, faceLandmarkerService)
│   ├── store/               # Zustand state stores (useStore.ts, useCmsStore.ts)
│   └── types/               # Shared TypeScript definitions (company.ts, language.ts)
└── android/                 # Capacitor Android native project
```

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Framer Motion (`motion`), Zustand, React Router v7, Monaco Editor (`@monaco-editor/react`), Recharts, Lucide Icons
- **Vision & Speech**: `@mediapipe/tasks-vision` (FaceLandmarker), Sarvam AI (Multilingual STT & TTS), Capacitor Speech Recognition & TTS
- **Backend & AI**: Node.js, Express 4 (`server/index.ts`), Groq API, Google GenAI SDK (`@google/genai`), Supabase (`@supabase/supabase-js`)
- **Mobile**: Capacitor Android (`@capacitor/android`, `@capacitor/cli`, `@capacitor/core`)

---

## Getting Started

### Prerequisites
- Node.js `v20+` (tested with `v22.x`) and `npm`
- API keys configured in `.env` (optional fallback logic keeps local problem banks and in-browser test runners working even if an LLM key is unavailable)

### Environment Variables
Create a `.env` file in the repository root:

```env
PORT=3000
VITE_GROQ_API_KEY=your_groq_api_key
VITE_GEMINI_API_KEY=your_gemini_api_key
SARVAM_API_KEY=your_sarvam_api_key
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Install & Run Locally

```bash
# Install dependencies
npm install

# Run full-stack development server (Express API + Vite frontend on http://localhost:3000)
npm run dev
```

### Verification & Build Scripts

```bash
# Type-check with TypeScript
npm run lint

# Build production frontend bundle into dist/
npm run build

# Run production Express server serving dist/
npm run preview
```
