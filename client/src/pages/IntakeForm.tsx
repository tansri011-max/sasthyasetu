import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { User, Thermometer, Activity, CheckCircle, ChevronRight, ChevronLeft, Loader2 } from "lucide-react";

const DISTRICTS = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh",
  "Comilla", "Narayanganj", "Gazipur", "Bogura", "Jessore", "Dinajpur", "Feni"];

const COMPLAINTS = [
  "Fever", "Cough", "Diarrhea", "Vomiting", "Headache", "Chest pain",
  "Shortness of breath", "Abdominal pain", "Skin rash", "Joint pain",
  "Unconsciousness/Fainting", "Bleeding", "Dizziness", "Fatigue", "Other"
];

const SYMPTOM_OPTIONS = [
  "High temperature (>38°C)", "Chills and shivering", "Body aches", "Night sweats",
  "Persistent cough", "Bloody cough", "Shortness of breath", "Wheezing",
  "Severe headache", "Stiff neck", "Vomiting", "Bloody diarrhea",
  "Abdominal cramps", "Skin rash", "Yellow eyes/skin", "Loss of appetite",
  "Weight loss", "Swollen lymph nodes", "Decreased fetal movement (if pregnant)", "Chest tightness"
];

const formSchema = z.object({
  patientName: z.string().min(2, "Name required"),
  patientAge: z.string().min(1, "Age required"),
  patientGender: z.string().min(1, "Gender required"),
  district: z.string().min(1, "District required"),
  chiefComplaint: z.string().min(1, "Chief complaint required"),
  symptomDuration: z.string().min(1, "Duration required"),
  temperature: z.string().optional(),
  heartRate: z.string().optional(),
  systolicBp: z.string().optional(),
  diastolicBp: z.string().optional(),
  oxygenSat: z.string().optional(),
  chwName: z.string().min(2, "CHW name required"),
});

type FormData = z.infer<typeof formSchema>;

const STEPS = [
  { title: "Patient Info", icon: User },
  { title: "Symptoms", icon: Activity },
  { title: "Vitals", icon: Thermometer },
  { title: "Submit", icon: CheckCircle },
];

export default function IntakeForm() {
  const [step, setStep] = useState(0);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData & { symptoms: string }) => {
      const res = await apiRequest("POST", "/api/triage", data);
      return res.json();
    },
    onSuccess: (data) => {
      navigate(`/result/${data.id}`);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to submit triage. Please try again.", variant: "destructive" });
    },
  });

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const onSubmit = (data: FormData) => {
    mutation.mutate({ ...data, symptoms: JSON.stringify(selectedSymptoms) });
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Patient Intake Form</h1>
          <p className="text-sm text-muted-foreground mt-1">Complete all steps to generate AI triage assessment</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="flex items-center gap-2 flex-shrink-0">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  i === step ? "bg-teal-600 text-white" :
                  i < step ? "bg-emerald-100 text-emerald-700" :
                  "bg-gray-100 text-gray-400"
                }`}>
                  <Icon className="w-3.5 h-3.5" />
                  {s.title}
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />}
              </div>
            );
          })}
        </div>

        <Progress value={progress} className="mb-6 h-1.5" />

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step 0: Patient Info */}
          {step === 0 && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base text-teal-700 flex items-center gap-2">
                  <User className="w-4 h-4" /> Patient Demographics
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="patientName">Patient Name *</Label>
                  <Input id="patientName" data-testid="input-patient-name" placeholder="Full name" {...register("patientName")} className="mt-1" />
                  {errors.patientName && <p className="text-red-500 text-xs mt-1">{errors.patientName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="patientAge">Age *</Label>
                  <Input id="patientAge" data-testid="input-patient-age" type="number" placeholder="Age in years" {...register("patientAge")} className="mt-1" />
                  {errors.patientAge && <p className="text-red-500 text-xs mt-1">{errors.patientAge.message}</p>}
                </div>
                <div>
                  <Label>Gender *</Label>
                  <Select onValueChange={v => setValue("patientGender", v)}>
                    <SelectTrigger className="mt-1" data-testid="select-gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.patientGender && <p className="text-red-500 text-xs mt-1">{errors.patientGender.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label>District *</Label>
                  <Select onValueChange={v => setValue("district", v)}>
                    <SelectTrigger className="mt-1" data-testid="select-district">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      {DISTRICTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="chwName">CHW Name *</Label>
                  <Input id="chwName" data-testid="input-chw-name" placeholder="Your name as health worker" {...register("chwName")} className="mt-1" />
                  {errors.chwName && <p className="text-red-500 text-xs mt-1">{errors.chwName.message}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 1: Symptoms */}
          {step === 1 && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base text-teal-700 flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Symptom Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label>Chief Complaint *</Label>
                  <Select onValueChange={v => setValue("chiefComplaint", v)}>
                    <SelectTrigger className="mt-1" data-testid="select-complaint">
                      <SelectValue placeholder="Main reason for visit" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPLAINTS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.chiefComplaint && <p className="text-red-500 text-xs mt-1">{errors.chiefComplaint.message}</p>}
                </div>

                <div>
                  <Label>Symptom Duration *</Label>
                  <Select onValueChange={v => setValue("symptomDuration", v)}>
                    <SelectTrigger className="mt-1" data-testid="select-duration">
                      <SelectValue placeholder="How long?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="less-than-24h">Less than 24 hours</SelectItem>
                      <SelectItem value="1-3-days">1–3 days</SelectItem>
                      <SelectItem value="4-7-days">4–7 days</SelectItem>
                      <SelectItem value="1-2-weeks">1–2 weeks</SelectItem>
                      <SelectItem value="more-than-2-weeks">More than 2 weeks</SelectItem>
                      <SelectItem value="more-than-1-month">More than 1 month</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.symptomDuration && <p className="text-red-500 text-xs mt-1">{errors.symptomDuration.message}</p>}
                </div>

                <div>
                  <Label className="mb-2 block">Additional Symptoms (select all that apply)</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto p-1">
                    {SYMPTOM_OPTIONS.map(s => (
                      <div key={s} className="flex items-center gap-2 p-2 rounded-lg hover:bg-teal-50 transition-colors cursor-pointer"
                        onClick={() => toggleSymptom(s)}>
                        <Checkbox
                          id={s}
                          checked={selectedSymptoms.includes(s)}
                          onCheckedChange={() => toggleSymptom(s)}
                          data-testid={`symptom-${s.toLowerCase().replace(/\s+/g, "-").slice(0, 20)}`}
                        />
                        <label htmlFor={s} className="text-sm cursor-pointer leading-tight">{s}</label>
                      </div>
                    ))}
                  </div>
                  {selectedSymptoms.length > 0 && (
                    <p className="text-xs text-teal-600 mt-2">{selectedSymptoms.length} symptom(s) selected</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Vitals */}
          {step === 2 && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base text-teal-700 flex items-center gap-2">
                  <Thermometer className="w-4 h-4" /> Vital Signs (Optional but recommended)
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input id="temperature" data-testid="input-temperature" type="number" step="0.1" placeholder="e.g. 38.5" {...register("temperature")} className="mt-1" />
                  <p className="text-xs text-muted-foreground mt-1">Normal: 36.1–37.2°C</p>
                </div>
                <div>
                  <Label htmlFor="heartRate">Heart Rate (bpm)</Label>
                  <Input id="heartRate" data-testid="input-heart-rate" type="number" placeholder="e.g. 80" {...register("heartRate")} className="mt-1" />
                  <p className="text-xs text-muted-foreground mt-1">Normal: 60–100 bpm</p>
                </div>
                <div>
                  <Label htmlFor="systolicBp">Systolic BP (mmHg)</Label>
                  <Input id="systolicBp" data-testid="input-systolic" type="number" placeholder="e.g. 120" {...register("systolicBp")} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="diastolicBp">Diastolic BP (mmHg)</Label>
                  <Input id="diastolicBp" data-testid="input-diastolic" type="number" placeholder="e.g. 80" {...register("diastolicBp")} className="mt-1" />
                  <p className="text-xs text-muted-foreground mt-1">Normal: 120/80 mmHg</p>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="oxygenSat">Oxygen Saturation (%)</Label>
                  <Input id="oxygenSat" data-testid="input-oxygen" type="number" placeholder="e.g. 98" {...register("oxygenSat")} className="mt-1" />
                  <p className="text-xs text-muted-foreground mt-1">Normal: 95–100%. Below 90% is critical.</p>
                </div>

                <div className="sm:col-span-2 bg-amber-50 border border-amber-200 rounded-lg p-4 mt-2">
                  <p className="text-sm text-amber-700 font-medium">Ready to submit?</p>
                  <p className="text-xs text-amber-600 mt-1">Our AI will analyze all symptoms and vitals using WHO clinical guidelines to generate a triage assessment.</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base text-teal-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Confirm & Submit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-4 bg-teal-50 rounded-lg">
                    <p className="text-sm font-medium text-teal-800 mb-2">Patient Summary</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">{watch("patientName") || "—"}</span></div>
                      <div><span className="text-muted-foreground">Age:</span> <span className="font-medium">{watch("patientAge") || "—"}</span></div>
                      <div><span className="text-muted-foreground">Gender:</span> <span className="font-medium">{watch("patientGender") || "—"}</span></div>
                      <div><span className="text-muted-foreground">District:</span> <span className="font-medium">{watch("district") || "—"}</span></div>
                      <div><span className="text-muted-foreground">Complaint:</span> <span className="font-medium">{watch("chiefComplaint") || "—"}</span></div>
                      <div><span className="text-muted-foreground">Duration:</span> <span className="font-medium">{watch("symptomDuration") || "—"}</span></div>
                    </div>
                  </div>
                  {selectedSymptoms.length > 0 && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 mb-2">Additional Symptoms ({selectedSymptoms.length})</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedSymptoms.map(s => (
                          <span key={s} className="text-xs bg-white border border-gray-200 text-gray-600 rounded-full px-2 py-0.5">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <p className="text-sm text-emerald-700">
                      <strong>AI Triage Ready.</strong> Click "Generate Triage Report" to analyze with WHO clinical protocols.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <Button type="button" variant="outline" className="flex-1 gap-2" onClick={() => setStep(s => s - 1)}
                data-testid="btn-previous">
                <ChevronLeft className="w-4 h-4" /> Previous
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button type="button" className="flex-1 bg-teal-600 hover:bg-teal-700 gap-2"
                onClick={() => setStep(s => s + 1)}
                data-testid="btn-next">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 gap-2"
                disabled={mutation.isPending} data-testid="btn-submit">
                {mutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <><CheckCircle className="w-4 h-4" /> Generate Triage Report</>}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
