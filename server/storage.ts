import { db } from "./db";
import { triageRecords, outbreakReports, type InsertTriage, type TriageRecord, type InsertOutbreak, type OutbreakReport } from "@shared/schema";
import { desc, eq, sql } from "drizzle-orm";

export interface IStorage {
  // Triage
  createTriageRecord(data: InsertTriage): TriageRecord;
  getAllTriageRecords(): TriageRecord[];
  getTriageById(id: number): TriageRecord | undefined;
  getTriageStats(): { total: number; byRisk: Record<string, number>; byDistrict: Record<string, number>; byCondition: Record<string, number> };

  // Outbreak
  createOutbreakReport(data: InsertOutbreak): OutbreakReport;
  getAllOutbreakReports(): OutbreakReport[];
  getOutbreakByDistrict(district: string): OutbreakReport[];
}

export class DatabaseStorage implements IStorage {
  createTriageRecord(data: InsertTriage): TriageRecord {
    return db.insert(triageRecords).values(data).returning().get();
  }

  getAllTriageRecords(): TriageRecord[] {
    return db.select().from(triageRecords).orderBy(desc(triageRecords.createdAt)).all();
  }

  getTriageById(id: number): TriageRecord | undefined {
    return db.select().from(triageRecords).where(eq(triageRecords.id, id)).get();
  }

  getTriageStats() {
    const all = db.select().from(triageRecords).all();
    const byRisk: Record<string, number> = {};
    const byDistrict: Record<string, number> = {};
    const byCondition: Record<string, number> = {};

    for (const r of all) {
      byRisk[r.riskLevel] = (byRisk[r.riskLevel] || 0) + 1;
      byDistrict[r.district] = (byDistrict[r.district] || 0) + 1;
      try {
        const conds: string[] = JSON.parse(r.probableConditions);
        for (const c of conds) {
          byCondition[c] = (byCondition[c] || 0) + 1;
        }
      } catch {}
    }

    return { total: all.length, byRisk, byDistrict, byCondition };
  }

  createOutbreakReport(data: InsertOutbreak): OutbreakReport {
    return db.insert(outbreakReports).values(data).returning().get();
  }

  getAllOutbreakReports(): OutbreakReport[] {
    return db.select().from(outbreakReports).orderBy(desc(outbreakReports.reportedAt)).all();
  }

  getOutbreakByDistrict(district: string): OutbreakReport[] {
    return db.select().from(outbreakReports).where(eq(outbreakReports.district, district)).all();
  }
}

export const storage = new DatabaseStorage();
