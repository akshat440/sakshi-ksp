<div align="center">

# 🛡️ SAKSHI
### Intelligent Conversational AI for the KSP Crime Database

**KSP Datathon 2026 · Prototype Submission**
Team **Insaaf** · Team Leader **Akshat Singh Tomar**

Ask the FIR database a question. In English, Kannada, or Hindi. Get a verified answer in under 2 seconds.

[![Live Demo](https://img.shields.io/badge/Live_Demo-online-2ea44f?style=for-the-badge&logo=vercel&logoColor=white)](https://sakshi-ksp-60075655260.development.catalystserverless.in/app/index.html)
[![Demo Video](https://img.shields.io/badge/Demo_Video-watch-EA4335?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/drive/folders/15452hzm7tJsgsbU8jt4tUJby4jrKeVt_?usp=sharing)
[![GitHub Repo](https://img.shields.io/badge/Source-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/akshat440/sakshi-ksp)

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Voice AI](https://img.shields.io/badge/Voice-Web_Speech_API-4285F4?style=flat-square&logo=googlechrome&logoColor=white)
![Languages](https://img.shields.io/badge/Languages-EN_%7C_KN_%7C_HI-FF6F00?style=flat-square)
![Status](https://img.shields.io/badge/Status-Prototype-blueviolet?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-informational?style=flat-square)

</div>

<br/>

## 🎯 The Problem

Officers and analysts rely on rigid dashboards and manual CCTNS/SQL lookups to find case information — slow, English-only, and inaccessible to non-technical field staff. There's no unified, natural-language way to ask the FIR database a question and trust the answer.

## 💡 The Solution

**SAKSHI** parses natural-language questions, detects the underlying intent, runs the right query against the FIR database, and replies in text *and* voice — in the officer's own language, with the evidence to back it up.

<div align="center">

| 🧩 Problem | ⚡ Solution | 📈 Impact |
|:---:|:---:|:---:|
| Manual, English-only lookups slow down field work | Trilingual, voice-first conversational query engine | Minutes → **under 2 seconds**, with a visible evidence trail |

</div>

<br/>

## 🏗️ Architecture

```mermaid
flowchart LR
    A["👮 Officer / Analyst<br/>speaks or types EN · KN · HI"] --> B
    B["🎙️ Speech Recognition<br/>Web Speech API"] --> C
    C["🧠 Intent Detection<br/>COUNT · TREND · COMPARE · SUMMARY"] --> D
    D["⚙️ Parallel Query Engine<br/>bypasses row-limit caps"] --> E
    E["📊 Response Builder<br/>evidence trail + case IDs"] --> F
    F["🔊 UI + Voice Output<br/>text & spoken reply"]

    classDef officer fill:#0A2A5E,stroke:#0A2A5E,color:#fff,rx:8,ry:8
    classDef voice fill:#016B5E,stroke:#016B5E,color:#fff,rx:8,ry:8
    classDef intent fill:#8B3000,stroke:#8B3000,color:#fff,rx:8,ry:8
    classDef query fill:#5B3A8E,stroke:#5B3A8E,color:#fff,rx:8,ry:8
    classDef response fill:#B06E0A,stroke:#B06E0A,color:#fff,rx:8,ry:8
    classDef output fill:#1C5C8A,stroke:#1C5C8A,color:#fff,rx:8,ry:8

    class A officer
    class B voice
    class C intent
    class D query
    class E response
    class F output
```

```mermaid
flowchart TB
    subgraph FE["🖥️ FRONTEND"]
        F1["React 18 chat UI"]
        F2["Web Speech API"]
        F3["Voice + text input"]
        F4["PDF export"]
    end
    subgraph IL["🧠 INTELLIGENCE LAYER"]
        I1["Intent detection engine"]
        I2["Language routing EN/KN/HI"]
        I3["Context memory store"]
        I4["Evidence-trail builder"]
    end
    subgraph DL["🗄️ DATA LAYER"]
        D1["FIR case database"]
        D2["Parallel query engine"]
        D3["Crime-head index"]
        D4["District mapping"]
    end
    FE <==> IL
    IL <==> DL

    style FE fill:#0A2A5E,color:#fff,stroke:#0A2A5E
    style IL fill:#8B3000,color:#fff,stroke:#8B3000
    style DL fill:#016B5E,color:#fff,stroke:#016B5E
```

<br/>

## ✨ Key Features

<div align="center">

| | Feature | Description |
|:---:|---|---|
| 🧠 | **Multi-Intent NLU** | Detects COUNT, TREND, COMPARE, SUMMARY & LIST intent from free-form questions |
| 🌐 | **Trilingual Support** | Understands and replies in English, Kannada (`kn-IN`) and Hindi (`hi-IN`) |
| 🎙️ | **Voice-First Interface** | Speak a query, hear a spoken answer via built-in STT/TTS |
| 🗃️ | **Real FIR Database** | Queries live Karnataka Police FIR records — not mock data |
| 🔁 | **Context Memory** | Follow-ups like *"and last month?"* resolve using conversation history |
| 🔎 | **Evidence-Backed Answers** | Every response cites the underlying case IDs and query used |
| ⚡ | **Parallel Query Engine** | Bypasses row-limit caps for true, verified totals |
| 📄 | **PDF Conversation Export** | Full chat history exports as a formatted, shareable report |

</div>

<br/>

## 🧰 Tech Stack

<div align="center">

![React](https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Web Speech API](https://img.shields.io/badge/Web_Speech_API-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)

</div>

| Layer | Technologies |
|---|---|
| **Frontend** | React 18 · JSX · Web Speech API (SpeechRecognition + SpeechSynthesis) |
| **NLU / Intent Engine** | Custom multi-intent classifier · entity extraction (district, crime head, date range) |
| **Voice & Language** | EN-IN / KN-IN / HI-IN speech models · transliteration maps · real-time TTS |
| **Backend** | Node.js (Express) · serverless functions · parallel `Promise.all()` query dispatch |
| **Database & Query** | FIR case database · SQL-like query layer · crime-head & district indexing |
| **Export & Reporting** | PDF-formatted conversation export with timestamps |

<br/>

## 💬 Sample Queries

> **"How many chain-snatching cases in Bengaluru this month?"**
> SAKSHI detects a `COUNT + LOCATION + TEMPORAL` intent, queries the FIR table filtered by crime head and district, and returns the verified total with a case-ID list.

> **"ಬೆಂಗಳೂರಿನಲ್ಲಿ ಸರಗಳ್ಳತನ ಪ್ರಕರಣಗಳ ಸಂಖ್ಯೆ?"** *(Kannada)*
> The same question, spoken in Kannada, is transcribed, understood, and answered with the same accuracy — read back aloud in Kannada.

<br/>

## 🚀 Getting Started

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

<br/>

## 🗺️ Roadmap

| Phase | Focus |
|---|---|
| 🔵 **Phase 1 — Near Term** | Live CCTNS data integration · offline-capable mobile app · Tamil / Telugu / Marathi voice support |
| 🟠 **Phase 2 — Mid Term** | Cross-district intelligence sharing · proactive crime-spike alerts · WhatsApp/SMS channel |
| 🟢 **Phase 3 — Long Term** | Statewide rollout · network-graph & forecasting analytics · national crime-records integration |

<br/>

## 👥 Team

<div align="center">

| Role | Name |
|:---:|:---:|
| **Team Name** | Insaaf |
| **Team Leader** | Akshat Singh Tomar |
| **Team Size** | 1 |

</div>

<br/>

## 📄 License

This project is submitted as a prototype for KSP Datathon 2026. Add your chosen license (e.g. MIT) here before making the repository public, if not already specified.

<div align="center">

---
Built for Karnataka State Police · KSP Datathon 2026

</div>
