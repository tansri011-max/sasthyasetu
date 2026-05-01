import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Activity, AlertTriangle, CheckCircle, Clock, User, ChevronRight, Wifi } from "lucide-react";
import type { TriageRecord } from "@shared/schema";

const RISK_BADGE: Record<string, { variant: string; label: string; class: string }> = {
  critical: { variant: "destructive", label: "Critical", class: "bg-red-100 text-red-700 border-red-300" },
  high:     { variant: "outline",     label: "High",     class: "bg-orange-100 text-orange-700 border-orange-300" },
  medium:   { variant: "outline",     label: "Medium",   class: "bg-amber-100 text-amber-700 border-amber-300" },
  low:      { variant: "outline",     label: "Low",      class: "bg-emerald-100 text-emerald-700 border-emerald-300" },
};

export default function CHWDashboard() {
  const { data: records = [], isLoading } = useQuery<TriageRecord[]>({
    queryKey: ["/api/triage"],
    queryFn: () => apiRequest("GET", "/api/triage").then(r => r.json()),
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: () => apiRequest("GET", "/api/stats").then(r => r.json()),
  });

  const today = records.filter(r => {
    const d = new Date(r.createdAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  const criticalAndHigh = records.filter(r => r.riskLevel === "critical" || r.riskLevel === "high").slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">CHW Dashboard</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <span className="live-dot w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Community Health Worker Portal
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs text-teal-600 border-teal-200 gap-1">
              <Wifi className="w-3 h-3" /> Online
            </Badge>
            <Link href="/intake">
              <Button size="sm" className="bg-teal-600 hover:bg-teal-700 gap-2" data-testid="btn-new-patient">
                <Plus className="w-4 h-4" /> New Patient
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Triaged", value: stats?.total || 0, icon: Activity, color: "text-teal-600", bg: "bg-teal-50" },
            { label: "Critical", value: stats?.byRisk?.critical || 0, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
            { label: "High Risk", value: stats?.byRisk?.high || 0, icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
            { label: "Today", value: today.length, icon: Clock, color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className="border-0 shadow-sm stat-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className={`text-xl font-bold ${color}`} data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Alerts: Critical/High */}
        {criticalAndHigh.length > 0 && (
          <Card className="border-0 shadow-sm border-l-4 border-l-red-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Urgent Attention Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {criticalAndHigh.map(r => {
                  const rb = RISK_BADGE[r.riskLevel];
                  return (
                    <Link key={r.id} href={`/result/${r.id}`}>
                      <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                        data-testid={`alert-record-${r.id}`}>
                        <div className="w-8 h-8 bg-red-200 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-red-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{r.patientName}</p>
                          <p className="text-xs text-muted-foreground">{r.district} · {r.chiefComplaint}</p>
                        </div>
                        <Badge className={`text-xs ${rb.class} flex-shrink-0`}>{rb.label}</Badge>
                        <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent patients */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-700">Recent Patients</CardTitle>
            <span className="text-xs text-muted-foreground">{records.length} total</span>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 text-center text-muted-foreground text-sm">Loading records...</div>
            ) : records.length === 0 ? (
              <div className="p-8 text-center">
                <Activity className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No patients triaged yet.</p>
                <Link href="/intake">
                  <Button className="mt-3 bg-teal-600 hover:bg-teal-700" size="sm">Triage First Patient</Button>
                </Link>
              </div>
            ) : (
              <ScrollArea className="h-[360px]">
                <div className="divide-y">
                  {records.slice(0, 20).map(r => {
                    const rb = RISK_BADGE[r.riskLevel] || RISK_BADGE.low;
                    let conditions: string[] = [];
                    try { conditions = JSON.parse(r.probableConditions); } catch {}
                    return (
                      <Link key={r.id} href={`/result/${r.id}`}>
                        <div className="flex items-center gap-3 px-4 py-3 hover:bg-teal-50 transition-colors cursor-pointer"
                          data-testid={`patient-row-${r.id}`}>
                          <div className="w-9 h-9 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-teal-700" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{r.patientName}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {r.district} · {r.chiefComplaint} · {conditions[0] || "Unknown"}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0 flex flex-col items-end gap-1">
                            <Badge className={`text-xs ${rb.class}`}>{rb.label}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(r.createdAt).toLocaleDateString("en-BD")}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 ml-1" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-3">
          <Link href="/intake">
            <Button variant="outline" className="w-full gap-2 border-teal-200 text-teal-700 hover:bg-teal-50" data-testid="quick-new-patient">
              <Plus className="w-4 h-4" /> New Triage
            </Button>
          </Link>
          <Link href="/map">
            <Button variant="outline" className="w-full gap-2 border-amber-200 text-amber-700 hover:bg-amber-50" data-testid="quick-map">
              <Activity className="w-4 h-4" /> Outbreaks
            </Button>
          </Link>
          <Link href="/admin">
            <Button variant="outline" className="w-full gap-2 border-gray-200 text-gray-700 hover:bg-gray-50" data-testid="quick-admin">
              <CheckCircle className="w-4 h-4" /> Reports
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
