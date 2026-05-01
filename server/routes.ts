import type { Express } from "express";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { storage } from "./storage";
import { insertTriageSchema, insertOutbreakSchema } from "@shared/schema";

// AI Triage Engine - rule-based + scoring (no external API needed for demo)
function performTriage(data: {
  chiefComplaint: string;
  symptoms: string[];
  temperature?: number;
  heartRate?: number;
  systolicBp?: number;
  diastolicBp?: number;
  oxygenSat?: number;
  patientAge: number;
  symptomDuration: string;
}) {
  let riskScore = 0;
  const conditions: string[] = [];
  let recommendation = "";

  const { chiefComplaint, symptoms, temperature, heartRate, systolicBp, diastolicBp, oxygenSat, patientAge, symptomDuration } = data;

  // Vital sign scoring
  if (temperature && temperature >= 39.5) riskScore += 3;
  else if (temperature && temperature >= 38.5) riskScore += 2;
  else if (temperature && temperature >= 38) riskScore += 1;

  if (heartRate && heartRate > 120) riskScore += 3;
  else if (heartRate && heartRate > 100) riskScore += 1;
  else if (heartRate && heartRate < 50) riskScore += 2;

  if (systolicBp && systolicBp > 180) riskScore += 4;
  else if (systolicBp && systolicBp > 160) riskScore += 2;
  else if (systolicBp && systolicBp < 90) riskScore += 4;

  if (oxygenSat && oxygenSat < 90) riskScore += 5;
  else if (oxygenSat && oxygenSat < 94) riskScore += 3;

  // Age risk
  if (patientAge > 65 || patientAge < 5) riskScore += 1;

  // Symptom duration
  if (symptomDuration === "more-than-2-weeks") riskScore += 1;
  if (symptomDuration === "more-than-1-month") riskScore += 2;

  // Symptom-condition matching
  const allSymptoms = [chiefComplaint.toLowerCase(), ...symptoms.map(s => s.toLowerCase())].join(" ");

  if (allSymptoms.includes("chest pain") || allSymptoms.includes("chest")) {
    riskScore += 5;
    conditions.push("Cardiac Event");
    conditions.push("Pneumonia");
  }
  if (allSymptoms.includes("breathing") || allSymptoms.includes("shortness") || allSymptoms.includes("breath")) {
    riskScore += 4;
    conditions.push("Respiratory Infection");
    if (!conditions.includes("Pneumonia")) conditions.push("Pneumonia");
  }
  if (allSymptoms.includes("fever") || allSymptoms.includes("high temperature")) {
    if (!conditions.includes("Dengue Fever")) conditions.push("Dengue Fever");
    conditions.push("Malaria");
    conditions.push("Typhoid");
  }
  if (allSymptoms.includes("diarrhea") || allSymptoms.includes("vomiting")) {
    conditions.push("Gastroenteritis");
    conditions.push("Cholera (if severe)");
    riskScore += 2;
  }
  if (allSymptoms.includes("headache") || allSymptoms.includes("head")) {
    if (!conditions.includes("Dengue Fever")) conditions.push("Dengue Fever");
    conditions.push("Hypertensive Crisis");
  }
  if (allSymptoms.includes("cough")) {
    if (!conditions.includes("Tuberculosis")) conditions.push("Tuberculosis");
    if (!conditions.includes("Respiratory Infection")) conditions.push("Respiratory Infection");
  }
  if (allSymptoms.includes("rash") || allSymptoms.includes("skin")) {
    conditions.push("Dengue Fever");
    conditions.push("Measles");
  }
  if (allSymptoms.includes("unconscious") || allSymptoms.includes("faint")) {
    riskScore += 6;
    conditions.push("Stroke");
    conditions.push("Hypoglycemia");
    conditions.push("Cardiac Event");
  }
  if (allSymptoms.includes("bleeding") || allSymptoms.includes("blood")) {
    riskScore += 4;
    if (!conditions.includes("Dengue Fever")) conditions.push("Dengue Fever");
    conditions.push("Internal Bleeding");
  }

  // Deduplicate conditions
  const uniqueConditions = [...new Set(conditions)].slice(0, 3);
  if (uniqueConditions.length === 0) uniqueConditions.push("General Illness", "Upper Respiratory Infection");

  // Determine risk level
  let riskLevel: string;
  if (riskScore >= 10) {
    riskLevel = "critical";
    recommendation = "EMERGENCY: Immediately call ambulance or arrange emergency transport to hospital. Do not leave patient alone. Notify district health officer.";
  } else if (riskScore >= 6) {
    riskLevel = "high";
    recommendation = "URGENT: Patient must visit Upazila Health Complex within 24 hours. Provide first aid, keep patient calm and hydrated. Arrange transport if needed.";
  } else if (riskScore >= 3) {
    riskLevel = "medium";
    recommendation = "MODERATE: Schedule clinic visit within 2-3 days. Monitor vitals every 4 hours. Advise rest, hydration, and oral medication if applicable.";
  } else {
    riskLevel = "low";
    recommendation = "MILD: Home management recommended. Advise adequate rest, oral rehydration, and follow-up in 5-7 days if symptoms persist.";
  }

  return { riskLevel, probableConditions: uniqueConditions, recommendation, riskScore };
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Triage endpoints
  app.post("/api/triage", (req, res) => {
    try {
      const body = req.body;
      const symptoms: string[] = JSON.parse(body.symptoms || "[]");

      const triageResult = performTriage({
        chiefComplaint: body.chiefComplaint,
        symptoms,
        temperature: body.temperature ? parseFloat(body.temperature) : undefined,
        heartRate: body.heartRate ? parseInt(body.heartRate) : undefined,
        systolicBp: body.systolicBp ? parseInt(body.systolicBp) : undefined,
        diastolicBp: body.diastolicBp ? parseInt(body.diastolicBp) : undefined,
        oxygenSat: body.oxygenSat ? parseInt(body.oxygenSat) : undefined,
        patientAge: parseInt(body.patientAge),
        symptomDuration: body.symptomDuration,
      });

      const record = storage.createTriageRecord({
        ...body,
        patientAge: parseInt(body.patientAge),
        temperature: body.temperature ? parseFloat(body.temperature) : null,
        heartRate: body.heartRate ? parseInt(body.heartRate) : null,
        systolicBp: body.systolicBp ? parseInt(body.systolicBp) : null,
        diastolicBp: body.diastolicBp ? parseInt(body.diastolicBp) : null,
        oxygenSat: body.oxygenSat ? parseInt(body.oxygenSat) : null,
        riskLevel: triageResult.riskLevel,
        probableConditions: JSON.stringify(triageResult.probableConditions),
        recommendation: triageResult.recommendation,
        createdAt: Date.now(),
      });

      res.json({ ...record, triageResult });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/triage", (_req, res) => {
    const records = storage.getAllTriageRecords();
    res.json(records);
  });

  app.get("/api/triage/:id", (req, res) => {
    const record = storage.getTriageById(parseInt(req.params.id));
    if (!record) return res.status(404).json({ error: "Not found" });
    res.json(record);
  });

  app.get("/api/stats", (_req, res) => {
    const stats = storage.getTriageStats();
    res.json(stats);
  });

  // Outbreak reports
  app.post("/api/outbreak", (req, res) => {
    try {
      const record = storage.createOutbreakReport({
        ...req.body,
        caseCount: parseInt(req.body.caseCount),
        reportedAt: Date.now(),
      });
      res.json(record);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/outbreak", (_req, res) => {
    const reports = storage.getAllOutbreakReports();
    res.json(reports);
  });

  // Seed demo data if empty
  app.post("/api/seed", (_req, res) => {
    const existing = storage.getAllTriageRecords();
    if (existing.length > 0) return res.json({ message: "Already seeded" });

    const districts = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh"];
    const conditions = [
      { complaint: "Fever", symptoms: ["High temperature", "Headache", "Body ache"], risk: "medium" },
      { complaint: "Chest pain", symptoms: ["Chest tightness", "Shortness of breath"], risk: "high" },
      { complaint: "Diarrhea", symptoms: ["Vomiting", "Abdominal cramps"], risk: "medium" },
      { complaint: "Cough", symptoms: ["Cough for 2 weeks", "Night sweats", "Weight loss"], risk: "high" },
      { complaint: "Headache", symptoms: ["Severe headache", "Dizziness"], risk: "low" },
    ];
    const chws = ["Fatema Begum", "Rohima Khatun", "Nasrin Akter", "Shirin Parvin"];

    for (let i = 0; i < 30; i++) {
      const c = conditions[i % conditions.length];
      const district = districts[i % districts.length];
      const triageResult = performTriage({
        chiefComplaint: c.complaint,
        symptoms: c.symptoms,
        patientAge: 20 + (i % 50),
        symptomDuration: "1-3-days",
        temperature: 37 + Math.random() * 2,
        heartRate: 70 + Math.floor(Math.random() * 40),
      });
      storage.createTriageRecord({
        patientName: `Patient ${i + 1}`,
        patientAge: 20 + (i % 50),
        patientGender: i % 2 === 0 ? "male" : "female",
        district,
        chiefComplaint: c.complaint,
        symptoms: JSON.stringify(c.symptoms),
        temperature: 37 + Math.random() * 2,
        heartRate: 70 + Math.floor(Math.random() * 40),
        systolicBp: 110 + Math.floor(Math.random() * 50),
        diastolicBp: 70 + Math.floor(Math.random() * 30),
        oxygenSat: 95 + Math.floor(Math.random() * 5),
        symptomDuration: "1-3-days",
        riskLevel: triageResult.riskLevel,
        probableConditions: JSON.stringify(triageResult.probableConditions),
        recommendation: triageResult.recommendation,
        chwName: chws[i % chws.length],
        createdAt: Date.now() - (i * 3600000),
      });
    }

    // Seed outbreak data
    const diseases = ["Dengue", "Malaria", "Cholera", "Typhoid"];
    for (const district of districts) {
      for (const disease of diseases.slice(0, 2)) {
        storage.createOutbreakReport({
          district,
          disease,
          caseCount: Math.floor(Math.random() * 100) + 5,
          severity: ["low", "moderate", "high"][Math.floor(Math.random() * 3)],
          reportedAt: Date.now() - Math.floor(Math.random() * 7 * 24 * 3600000),
        });
      }
    }

    res.json({ message: "Seeded successfully" });
  });

  return httpServer;
}
