# SAKSHI — Intelligent Conversational AI for KSP Crime Database

**KSP Datathon 2026 — Prototype Submission**
Team **Insaaf** · Team Leader **Akshat Singh Tomar**

SAKSHI lets Karnataka State Police officers query the FIR crime database in plain language — English, Kannada, or Hindi — and get instant, evidence-backed answers instead of manual dashboard lookups or CCTNS/SQL queries.

🔗 **Live demo:** https://sakshi-ksp-60075655260.development.catalystserverless.in/app/index.html
🎥 **Demo video:** https://drive.google.com/drive/folders/15452hzm7tJsgsbU8jt4tUJby4jrKeVt_?usp=sharing
💻 **Repository:** https://github.com/akshat440/sakshi-ksp

---

## Problem Statement

**Intelligent Conversational AI for KSP Crime Database**

Officers and analysts currently rely on rigid dashboards and manual database lookups to retrieve case information — a process that is slow, English-only, and largely inaccessible to non-technical field staff. There is no unified, natural-language way to ask the FIR database a question and get a fast, trustworthy answer.

## Solution Overview

SAKSHI is a conversational AI assistant purpose-built for the KSP FIR database. It parses natural-language questions, detects the underlying intent (`COUNT`, `TREND`, `COMPARE`, `SUMMARY`, `LIST`, etc.), runs the appropriate optimized query, and replies in both text and voice — in the officer's own language.

| | |
|---|---|
| **Problem** | Manual, English-only, dashboard-driven case lookups slow down field and analytical work. |
| **Solution** | A trilingual, voice-first chat interface that turns plain questions into verified answers in under 2 seconds. |
| **Impact** | Cuts lookup time from minutes to seconds, with a visible evidence trail behind every answer. |

## Key Features

- **Multi-Intent NLU** — detects COUNT, TREND, COMPARE, SUMMARY & LIST intent from free-form questions
- **Trilingual Support** — understands and replies in English, Kannada (`kn-IN`) and Hindi (`hi-IN`)
- **Voice-First Interface** — speech-to-text input and text-to-speech spoken replies
- **Real FIR Database** — queries live Karnataka Police FIR records, not mock data
- **Context Memory** — follow-up questions (e.g. *"and last month?"*) resolve using conversation history
- **Evidence-Backed Answers** — every response cites the underlying case IDs and query used
- **Parallel Query Engine** — bypasses row-limit caps for true, verified totals
- **PDF Conversation Export** — exports the full chat history as a formatted report

## Architecture

```
┌─────────────────────┐     ┌──────────────────────┐     ┌─────────────────────┐
│      Frontend        │     │  Intelligence Layer   │     │      Data Layer      │
│  React 18 chat UI     │────▶│  Intent detection      │────▶│  FIR case database    │
│  Web Speech API        │     │  Language routing      │     │  Parallel query engine │
│  Voice + text input     │◀────│  Context memory        │◀────│  Crime-head index      │
│  PDF export              │     │  Evidence-trail builder │     │  District mapping       │
└─────────────────────┘     └──────────────────────┘     └─────────────────────┘
```

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, JSX, Web Speech API (SpeechRecognition + SpeechSynthesis) |
| NLU / Intent Engine | Custom multi-intent classifier, entity extraction (district, crime head, date range) |
| Voice & Language | EN-IN / KN-IN / HI-IN speech models, transliteration maps, real-time TTS |
| Backend | Node.js (Express), serverless functions, parallel `Promise.all()` query dispatch |
| Database & Query | FIR case database, SQL-like query layer, crime-head & district indexing |
| Export & Reporting | PDF/PPTX-style export with timestamps and full conversation history |

## Sample Queries

> **"How many chain-snatching cases in Bengaluru this month?"**
> → SAKSHI detects a COUNT + LOCATION + TEMPORAL intent, queries the FIR table filtered by crime head and district, and returns the verified total with a case-ID list.

> **"ಬೆಂಗಳೂರಿನಲ್ಲಿ ಸರಗಳ್ಳತನ ಪ್ರಕರಣಗಳ ಸಂಖ್ಯೆ?"** *(Kannada)*
> → The same question, spoken in Kannada, is transcribed, understood, and answered with the same accuracy — read back aloud in Kannada.

## Getting Started

```bash
# Clone the repository
git clone https://github.com/akshat440/sakshi-ksp.git
cd sakshi-ksp

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# fill in your database and voice-API credentials

# Run locally
npm start
```

> ⚠️ Update the commands above if your project's actual install/run scripts differ — this section should match `package.json`.

## Project Status

This is a **prototype** submission for KSP Datathon 2026. See the submission deck for the estimated implementation cost and the phased roadmap toward a production rollout (CCTNS live-data integration, additional regional languages, statewide deployment).

## Team

| Role | Name |
|---|---|
| Team Name | Insaaf |
| Team Leader | Akshat Singh Tomar |
| Team Size | 1 |

## License

Add your chosen license here (e.g. MIT) before making the repository public, if not already specified.
