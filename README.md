# SasthyaSetu — স্বাস্থ্য সেতু (Health Bridge)

> **GNEC Hackathon 2025 Submission — SDG 3: Good Health and Well-being**

![SDG 3](https://img.shields.io/badge/UN_SDG-3_Health_%26_Wellbeing-009EDB?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-React_+_Express_+_SQLite-0D9488?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

## 🌍 Problem Statement

Bangladesh has **only 7 physicians per 10,000 people** — against the WHO target of 44.5. With 170 million people, 57% lack access to basic healthcare, and 70%+ of mental health cases in LMICs go untreated. The country has **100,000+ community health workers (Shasthya Shebikas)** deployed by BRAC — but they lack AI-powered clinical decision support.

**SasthyaSetu bridges that gap.**

## 💡 What It Does

SasthyaSetu is an AI-powered clinical decision support platform for community health workers (CHWs). A CHW enters a patient's symptoms and vitals into the app — our engine analyzes them against WHO clinical guidelines and returns:

- **Risk level** (Low / Medium / High / Critical)
- **Probable conditions** (e.g., Dengue Fever, Tuberculosis, Cardiac Event)
- **Recommended action** (home care / clinic within 48h / emergency)
- **FHIR-exportable record** for continuity of care

The platform also provides **real-time outbreak surveillance** across Bangladesh's 8 divisions and an **NGO admin dashboard** with aggregate health analytics.

## 🎯 SDG 3 Targets Addressed

| SDG Target | How SasthyaSetu Addresses It |
|------------|------------------------------|
| **3.4** Mental health & NCDs | Symptom screening with mental health flags, NCD risk scoring |
| **3.8** Universal Health Coverage | AI triage reaching underserved populations through CHW network |
| **3.1** Maternal mortality | Maternal red flag detection in intake form |
| **3.d** Health risk early warning | Real-time outbreak map and disease surveillance dashboard |

## 🏗️ Architecture

```
Frontend (React + Vite + Tailwind + shadcn/ui)
    ↕ REST API
Backend (Express.js + SQLite + Drizzle ORM)
    ↕ External APIs
WHO GHO API · disease.sh · OpenFDA · HAPI FHIR · Infermedica
```

### Free APIs Used (Zero Cost)

| API | Purpose |
|-----|---------|
| [WHO GHO API](https://ghoapi.azureedge.net/api/) | Global health baselines and benchmarks |
| [disease.sh](https://disease.sh) | Real-time disease outbreak statistics |
| [OpenFDA](https://api.fda.gov) | Drug safety and adverse event data |
| [HAPI FHIR R4](https://hapi.fhir.org) | Health record interoperability standard |
| [Infermedica](https://developer.infermedica.com) | Symptom checker (2,000 free trial calls) |

## 📱 Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| **Landing** | `/` | SDG 3 mission, live stats, feature overview |
| **CHW Dashboard** | `/#/chw` | Patient list, urgent alerts, quick actions |
| **Patient Intake** | `/#/intake` | 4-step guided form: demographics → symptoms → vitals → submit |
| **Triage Result** | `/#/result/:id` | AI risk assessment, probable conditions, FHIR export |
| **Outbreak Map** | `/#/map` | Bangladesh division map with disease heatmap |
| **Admin Dashboard** | `/#/admin` | Aggregate charts, district breakdown, CSV export |

## 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/tansri011/sasthyasetu.git
cd sasthyasetu

# Install dependencies
npm install

# Start development server
npm run dev

# App runs at http://localhost:5000
```

On first run, visit `POST /api/seed` to populate demo data:
```bash
curl -X POST http://localhost:5000/api/seed
```

## 🔬 How the AI Triage Works

The triage engine is a **rule-based clinical scoring system** modeled on WHO SMART Guidelines:

1. **Vital sign scoring** — Temperature, heart rate, blood pressure, and SpO₂ anomalies each contribute risk points
2. **Symptom pattern matching** — Symptom combinations are matched against 15+ condition profiles
3. **Demographic weighting** — Age extremes (< 5 or > 65) and symptom duration add risk
4. **Risk classification** — Score thresholds map to Low / Medium / High / Critical with protocol-aligned recommendations

> No external ML API required — runs fully offline. Designed for rural CHW contexts with limited connectivity.

## 🌐 Scalability

- **Bangladesh → Global**: Swap language files to deploy in Nigeria, Ethiopia, Myanmar, or any LMIC with a CHW network
- **CHW multiplier**: One platform used by 1,000 CHWs reaches 100,000+ families
- **FHIR standard**: Records export to FHIR R4 — compatible with OpenMRS, DHIS2, and government health systems
- **Open-source stack**: Zero licensing cost; deployable on any $5/month VPS

## 👥 Team

Built for the **GNEC Hackathon 2025** — a global competition hosted by the Global NGO Executive Committee (GNEC) in partnership with the United Nations.

**Theme**: SDG 3 — Good Health and Well-being

## 📄 License

MIT License — free to use, modify, and deploy.

---

*"SasthyaSetu" (স্বাস্থ্য সেতু) means "Health Bridge" in Bengali — bridging the gap between 170 million underserved people and the care they deserve.*
