import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, Phone, ArrowRight, Download, RotateCcw, Heart, Clock, User } from "lucide-react";
import type { TriageRecord } from "@shared/schema";

const RISK_CONFIG = {
  critical: {
    color: "bg-red-500",
    textColor: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-300",
    label: "CRITICAL",
    bengali: "জরুরি — এখনই হাসপাতালে যান",
    icon: AlertTriangle,
    pulse: true,
  },
  high: {
    color: "bg-orange-500",
    textColor: "text-orange-700",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-300",
    label: "HIGH RISK",
    bengali: "উচ্চ ঝুঁকি — ২৪ ঘণ্টার মধ্যে ক্লিনিকে যান",
    icon: AlertTriangle,
    pulse: false,
  },
  medium: {
    color: "bg-amber-400",
    textColor: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-300",
    label: "MODERATE",
    bengali: "মাঝারি ঝুঁকি — ২-৩ দিনের মধ্যে ডাক্তার দেখান",
    icon: AlertTriangle,
    pulse: false,
  },
  low: {
    color: "bg-emerald-500",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-300",
    label: "LOW RISK",
    bengali: "কম ঝুঁকি — বাড়িতে চিকিৎসা সম্ভব",
    icon: CheckCircle,
    pulse: false,
  },
};

export default function TriageResult() {
  const { id } = useParams();

  const { data: record, isLoading } = useQuery<TriageRecord>({
    queryKey: ["/api/triage", id],
    queryFn: () => apiRequest("GET", `/api/triage/${id}`).then(r => r.json()),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Generating AI triage assessment...</p>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Record not found.</p>
      </div>
    );
  }

  const risk = RISK_CONFIG[record.riskLevel as keyof typeof RISK_CONFIG] || RISK_CONFIG.low;
  const RiskIcon = risk.icon;
  let conditions: string[] = [];
  try { conditions = JSON.parse(record.probableConditions); } catch {}

  const formatDate = (ts: number) => new Date(ts).toLocaleString("en-BD", {
    dateStyle: "medium", timeStyle: "short"
  });

  const exportFHIR = () => {
    const fhirDoc = {
      resourceType: "Patient",
      id: `sasthyasetu-${record.id}`,
      name: [{ text: record.patientName }],
      gender: record.patientGender,
      extension: [{
        url: "http://hl7.org/fhir/StructureDefinition/patient-age",
        valueInteger: record.patientAge,
      }],
      condition: conditions.map(c => ({ code: { text: c } })),
      triage: {
        riskLevel: record.riskLevel,
        recommendation: record.recommendation,
        timestamp: new Date(record.createdAt).toISOString(),
      }
    };
    const blob = new Blob([JSON.stringify(fhirDoc, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `triage-${record.id}-fhir.json`; a.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Triage Assessment</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock className="w-3.5 h-3.5" /> {formatDate(record.createdAt)}
            </p>
          </div>
          <Badge className="text-xs" variant="outline">ID #{record.id}</Badge>
        </div>

        {/* Risk Level Card */}
        <Card className={`border-2 ${risk.borderColor} ${risk.bgColor}`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 ${risk.color} rounded-full flex items-center justify-center flex-shrink-0 ${risk.pulse ? "animate-pulse" : ""}`}>
                <RiskIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xl font-bold ${risk.textColor}`}>{risk.label}</span>
                </div>
                <p className={`text-sm font-medium ${risk.textColor} bengali`}>{risk.bengali}</p>
              </div>
            </div>

            <div className={`mt-4 p-4 bg-white/70 rounded-lg border ${risk.borderColor}`}>
              <p className="text-sm font-semibold text-gray-800 mb-1">Recommended Action:</p>
              <p className="text-sm text-gray-700 leading-relaxed" data-testid="text-recommendation">{record.recommendation}</p>
            </div>
          </CardContent>
        </Card>

        {/* Probable Conditions */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-teal-700 uppercase tracking-wide">Probable Conditions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {conditions.map((c, i) => (
                <div key={c} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium
                  ${i === 0 ? "bg-teal-50 border-teal-200 text-teal-800" : "bg-gray-50 border-gray-200 text-gray-700"}`}
                  data-testid={`condition-${i}`}>
                  <Heart className={`w-3.5 h-3.5 ${i === 0 ? "text-teal-600" : "text-gray-400"}`} />
                  {c}
                  {i === 0 && <Badge className="text-xs bg-teal-600 text-white ml-1">Primary</Badge>}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Based on WHO clinical guidelines. Requires confirmation by licensed medical professional.
            </p>
          </CardContent>
        </Card>

        {/* Patient Details */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-teal-700 uppercase tracking-wide flex items-center gap-2">
              <User className="w-4 h-4" /> Patient Record
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium" data-testid="text-patient-name">{record.patientName}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Age / Gender</p>
                <p className="font-medium">{record.patientAge} / {record.patientGender}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted-foreground">District</p>
                <p className="font-medium">{record.district}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Chief Complaint</p>
                <p className="font-medium">{record.chiefComplaint}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="font-medium">{record.symptomDuration?.replace(/-/g, " ")}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted-foreground">CHW</p>
                <p className="font-medium">{record.chwName}</p>
              </div>
            </div>

            {/* Vitals */}
            {(record.temperature || record.heartRate || record.systolicBp || record.oxygenSat) && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {record.temperature && (
                  <div className="p-3 bg-orange-50 border border-orange-100 rounded-lg text-center">
                    <p className="text-xs text-muted-foreground">Temp</p>
                    <p className="font-bold text-orange-700">{Number(record.temperature).toFixed(1)}°C</p>
                  </div>
                )}
                {record.heartRate && (
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-center">
                    <p className="text-xs text-muted-foreground">Heart Rate</p>
                    <p className="font-bold text-rose-700">{record.heartRate} bpm</p>
                  </div>
                )}
                {record.systolicBp && record.diastolicBp && (
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-center">
                    <p className="text-xs text-muted-foreground">Blood Pressure</p>
                    <p className="font-bold text-blue-700">{record.systolicBp}/{record.diastolicBp}</p>
                  </div>
                )}
                {record.oxygenSat && (
                  <div className={`p-3 rounded-lg text-center border ${record.oxygenSat < 94 ? "bg-red-50 border-red-100" : "bg-teal-50 border-teal-100"}`}>
                    <p className="text-xs text-muted-foreground">SpO₂</p>
                    <p className={`font-bold ${record.oxygenSat < 94 ? "text-red-700" : "text-teal-700"}`}>{record.oxygenSat}%</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency contacts */}
        {(record.riskLevel === "critical" || record.riskLevel === "high") && (
          <Card className="border-0 shadow-sm bg-red-50 border-red-200">
            <CardContent className="p-4">
              <p className="text-sm font-semibold text-red-800 mb-3">Emergency Contacts — Bangladesh</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "National Emergency", num: "999" },
                  { name: "Ambulance", num: "1994" },
                  { name: "DGHS Hotline", num: "16400" },
                  { name: "District Hospital", num: "Local 999" },
                ].map(({ name, num }) => (
                  <a key={name} href={`tel:${num}`}
                    className="flex items-center gap-2 p-2 bg-white rounded-lg border border-red-200 text-sm text-red-700 font-medium hover:bg-red-100 transition-colors">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">{name}</p>
                      <p className="font-bold">{num}</p>
                    </div>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/intake">
            <Button variant="outline" className="w-full gap-2" data-testid="btn-new-patient">
              <RotateCcw className="w-4 h-4" /> New Patient
            </Button>
          </Link>
          <Button className="bg-teal-600 hover:bg-teal-700 gap-2" onClick={exportFHIR} data-testid="btn-export-fhir">
            <Download className="w-4 h-4" /> Export FHIR
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground pb-4">
          This AI assessment is based on WHO clinical guidelines and is for decision support only. 
          Final diagnosis must be confirmed by a licensed medical professional.
        </p>
      </div>
    </div>
  );
}
