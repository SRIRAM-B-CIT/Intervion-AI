# Intervion AI

**Intervion AI** is an AI-powered, company-specific placement preparation and mock interview platform designed to simulate real-world fresher and campus hiring pipelines from start to finish. Built with React, TypeScript, Express, MediaPipe, Sarvam AI, Groq/Gemini LLMs, and Capacitor (Android), it combines recruiter-accurate multi-round workflows with adaptive interviewing, real-time facial & body-language coaching, multi-agent technical/cognitive assessments, and multilingual voice interaction.

---

## Table of Contents

- [What Intervion AI Does](#what-intervion-ai-does)
- [Collected Company & Question Bank Datasets](#collected-company--question-bank-datasets)
- [How Dynamic & Adaptive Interviewing Works](#how-dynamic--adaptive-interviewing-works)
- [Round-by-Round Features](#round-by-round-features)
- [Multilingual Voice Pipeline](#multilingual-voice-pipeline)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)

---

## What Intervion AI Does

Most interview prep tools give static flashcards or generic chatbots. **Intervion AI** models the full end-to-end hiring marathon of major recruiters—adapting the **exact sequence of rounds**, **role tracks**, **evaluation areas**, and **historical interview questions** to the company and role you select:

1. **Choose a Company & Role Track** inside the **Interview Marathon** (`MockMarathon`).
2. **Complete Each Round in Sequence**, with every module pre-configured from that company's selection dataset and question bank.
3. **Receive Dynamic Coaching & Performance Scoring** driven by your actual answers, coding test passes, cognitive accuracy, and webcam body language.
4. **Review Round Feedback & Advance Manually** — after completing each round (including AI-concluded interviews), you inspect your detailed round review before clicking **Next Round** to proceed.

---

## Collected Company & Question Bank Datasets

Intervion AI stores and structures two curated datasets inside `assets/` and compiles them into typed application modules:

### 1. Company Selection & Role Pipeline Dataset
- **Source**: `assets/Intervion_Company_Fresher_Selection_Dataset_2026_FIXED.xlsx` (`src/data/companySelectionData.ts`)
- **Coverage**: **24 companies** across 4 industry categories:
  - **IT Services (10)**: e.g., TCS (Ninja / Digital / Prime), Infosys, Wipro, Accenture, Cognizant, Capgemini, HCLTech, Tech Mahindra, LTIMindtree, Mphasis
  - **Product & Big Tech (9)**: e.g., Google, Microsoft, Amazon, Meta, Flipkart, Zoho, Atlassian, Adobe, Oracle
  - **Consulting / Big 4 (4)**: e.g., Deloitte, EY, PwC, KPMG
  - **Automotive R&D (1)**: e.g., Bosch / Continental-style embedded/R&D track
- **Granularity**: **97 role-specific round definitions**, including target role names, program tracks, CTC ranges, round durations, cutoff scores, evaluation focus areas, and company favicons/logos (`src/components/CompanyLogo.tsx`).
- **How It Works**: Selecting a company and role dynamically assembles that company's exact marathon pipeline—switching between Aptitude, Memory Grid, Pattern Completion, Coding Lab, Agent Build/Debug, Group Discussion, Technical Interview, Managerial Interview, and HR Interview rounds rather than forcing every company through one generic flow. Admins can also customize workflows via **Admin CMS** (`src/pages/AdminCMS.tsx`).

### 2. Historical & Practice Question Bank
- **Source**: `assets/Intervion_24_Company_Historical_Interview_Question_Bank_2026.xlsx` (`src/data/companyQuestionBank.ts`)
- **Coverage**: **367 question records** mapped across all **24 companies**, bucketed by round type:
  - **Technical (`technical`)**: 189 records
  - **Coding & DSA (`coding`)**: 87 records
  - **HR & Behavioral (`hr`)**: 68 records
  - **Aptitude (`aptitude`)**: 23 records
- **Evidence-Tier Transparency**: Every question carries an explicit evidence classification (`evidenceBadge`, `evidenceRank`, and `sourceUrl`):
  1. **`Candidate-Reported`** (80 records, Rank 1 — highest priority)
  2. **`Public Roundup`** (166 records, Rank 2)
  3. **`Role-Aligned Practice`** (121 records, Rank 3 fallback — transparently labeled as practice material and never misattributed as a historically asked company question)
- **Round Filtering**: If a company pipeline contains multiple interview stages (such as a **Technical Interview** followed by an **HR Interview** or **Managerial Interview**), the Technical interviewer pulls strictly from `technical` bank records while the HR/Managerial interviewer pulls from `hr` records.

---

## How Dynamic & Adaptive Interviewing Works

### 1. Answer-Driven Conversation & Automatic Round Progression (`src/pages/HRInterview.tsx`)
Instead of asking a fixed script of questions regardless of your answers, the Technical/Managerial/HR interviewer runs a structured evaluation loop on every turn:
- **Turn-by-Turn Evaluation**: The model evaluates your latest answer (`0–100`) for technical/behavioral accuracy, clarity, concrete examples, and role relevance, and outputs both `<eval score="..." action="..." />` and `<reply>...</reply>`.
- **Adaptive Branching Actions**:
  - **`follow_up`**: If your answer is vague, brief, or misses a critical detail (max 1 follow-up per topic), the interviewer probes deeper before moving on.
  - **`next_question`**: When your explanation is clear and sufficient (or after a follow-up), the interviewer briefly acknowledges your response and transitions to the next ranked company question.
  - **`conclude`**: The round concludes automatically and smoothly triggers feedback generation when:
    - All queued bank questions are covered, OR
    - At least 3 turns are completed and your performance is consistently strong (`>= 88` average) or clearly insufficient (`< 45` average), OR
    - Remaining interview timer falls under `75s`.
- **Manual Review Gate**: Once a round finishes, **Intervion AI** computes your real weighted score (**80%** turn answer quality + **20%** live presence/posture telemetry), displays the full AI evaluation, and waits for you to click **Next Round** manually.

### 2. Real-Time Facial Analysis & Behavioral Coaching (`src/services/faceLandmarkerService.ts`)
During camera-enabled Technical, Managerial, and HR interviews, **MediaPipe FaceLandmarker** (`@mediapipe/tasks-vision`) processes webcam frames locally in the browser (~2.5 FPS) with zero external video uploads. Beyond basic camera checks (`low light`, `multiple people detected`), it provides real-time **interview behavior coaching** designed to actively improve how you present yourself:

- **Eye Contact Tracking (`eyeContactOk`)**: Monitors head yaw/pitch and gaze orientation toward the interviewer/camera; prompts `"Keep eye contact with the interviewer"` or `"Keep eye contact with the interviewer (avoid looking down)"` when you look away or read off-screen.
- **Posture Alignment (`postureStraight`)**: Checks shoulder/head tilt and horizontal centering in frame; coaches `"Sit straight and keep your shoulders level"` or `"Sit straight and stay centered in frame"`.
- **Smile & Warm Expression (`isSmiling`)**: Measures mouth-corner elevation relative to lip geometry; gently reminds `"Remember to make a gentle smile while speaking"` during prolonged neutral/tense stretches and reinforces `"Great eye contact, upright posture & warm smile!"` when aligned.
- **Live Sidebar Coaching & AI Awareness**:
  - The right sidebar displays real-time **Eye Contact**, **Posture**, and **Expression** status badges alongside your live **Body Language & Presence** score and coaching message.
  - These live behavioral metrics (`eyeContactOk`, `postureStraight`, `isSmiling`, `confidenceScore`, `instantFeedback`) are passed into the AI interviewer's prompt context so the interviewer can naturally weave brief, encouraging non-verbal nudges into conversation when needed, and session averages (`eyeContactRate`, `smileEngagementRate`, `averagePostureScore`, `faceVisibilityRate`, `positionStability`) are included in final round feedback.

---

## Round-by-Round Features

| Round / Module | Route | Key Capabilities |
| :--- | :--- | :--- |
| **Interview Marathon Hub** | `/mock-marathon` | Browse all 24 companies by category, search recruiters, pick role-specific tracks (e.g., Ninja / Digital / Prime), track progress across rounds, and manually review & advance between stages. |
| **Resume Analyzer (ATS)** | `/resume` | Upload resumes for ATS keyword parsing, role-fit gap analysis, formatting diagnostics, and targeted improvement recommendations. |
| **Aptitude & Reasoning Test** | `/aptitude` | Timed MCQ round covering numerical, verbal, and logical topics tailored to the active company/track and seeded with company aptitude questions when available. |
| **3×3 Memory Grid** | `/memory-grid` | 15-second timed visual-spatial memorization & pattern recall game simulating cognitive hiring assessments. |
| **Pattern Completion** | `/patterns` | Raven's-style 3×3 matrix and visual inductive/deductive reasoning puzzles with difficulty progression. |
| **Coding Lab + Advice Mentor** | `/coding` | Monaco Editor supporting **JavaScript, Python, C++, and Java** with live sample & hidden test execution (`server/index.ts`), company coding question prompts, and a post-submission **AI Optimization Mentor** that critiques Big-O time/space complexity **without giving away solution code**. |
| **Agent Project Build** | `/agent-build` | Practical multi-file project implementation round evaluating architecture, feature completion, and AI-reviewed engineering quality. |
| **Agent Debugging Challenge** | `/agent-debug` | Realistic buggy project environments where candidates locate root causes, fix logic/runtime defects, and pass verification checks. |
| **Multi-Person GD Room** | `/group-discussion` | Multi-participant AI Group Discussion featuring distinct AI peers (**Priya** and **Rahul**) debating company-relevant topics alongside you, complete with realistic turn-taking, voice I/O, and group dynamics evaluation. |
| **Technical / Managerial / HR Interview** | `/hr` | Mode-aware adaptive interviewer backed by the 367-record company question bank, live MediaPipe facial/eye-contact/posture/smile coaching, turn-by-turn scoring, automatic wrap-up, and voice interaction. |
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
- Primary neural TTS and STT via **Sarvam AI** (`bulbul:v3` / `/api/sarvam/tts` and `/api/sarvam/stt`), assigning distinct voices for the HR interviewer (female/male) and GD peers (**Priya** and **Rahul**).
- Automatic fallback to **Web Speech API** (`window.speechSynthesis`) in browsers and **Capacitor Text-to-Speech / Speech Recognition** on Android builds.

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
- API keys for AI & voice services configured in `.env`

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

### Useful Scripts

```bash
# Type-check with TypeScript
npm run lint

# Build production frontend bundle into dist/
npm run build

# Run production Express server serving dist/
npm run preview
```
