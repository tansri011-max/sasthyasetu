import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Patient triage records
export const triageRecords = sqliteTable("triage_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  patientName: text("patient_name").notNull(),
  patientAge: integer("patient_age").notNull(),
  patientGender: text("patient_gender").notNull(),
  district: text("district").notNull(),
  chiefComplaint: text("chief_complaint").notNull(),
  symptoms: text("symptoms").notNull(), // JSON array as text
  temperature: real("temperature"),
  heartRate: integer("heart_rate"),
  systolicBp: integer("systolic_bp"),
  diastolicBp: integer("diastolic_bp"),
  oxygenSat: integer("oxygen_sat"),
  symptomDuration: text("symptom_duration").notNull(),
  riskLevel: text("risk_level").notNull(), // low/medium/high/critical
  probableConditions: text("probable_conditions").notNull(), // JSON array as text
  recommendation: text("recommendation").notNull(),
  chwName: text("chw_name").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const insertTriageSchema = createInsertSchema(triageRecords).omit({
  id: true,
});

export type InsertTriage = z.infer<typeof insertTriageSchema>;
export type TriageRecord = typeof triageRecords.$inferSelect;

// Disease outbreak reports
export const outbreakReports = sqliteTable("outbreak_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  district: text("district").notNull(),
  disease: text("disease").notNull(),
  caseCount: integer("case_count").notNull(),
  severity: text("severity").notNull(), // low/moderate/high
  reportedAt: integer("reported_at").notNull(),
});

export const insertOutbreakSchema = createInsertSchema(outbreakReports).omit({
  id: true,
});

export type InsertOutbreak = z.infer<typeof insertOutbreakSchema>;
export type OutbreakReport = typeof outbreakReports.$inferSelect;
