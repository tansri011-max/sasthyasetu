import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Download, Users, TrendingUp, Activity, AlertTriangle, FileText, Map } from "lucide-react";
import type { TriageRecord } from "@shared/schema";

const RISK_COLORS: Record<string, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#f59e0b",
  low: "#10b981",
};

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: () => apiRequest("GET", "/api/stats").then(r => r.json()),
  });

  const { data: records = [], isLoading: recordsLoading } = useQuery<TriageRecord[]>({
    queryKey: ["/api/triage"],
    queryFn: () => apiRequest("GET", "/api/triage").then(r => r.json()),
  });

  // Prepare chart data
  const riskChartData = stats ? Object.entries(stats.byRisk || {}).map(([risk, count]) => ({
    name: risk.charAt(0).toUpperCase() + risk.slice(1),
    count: count as number,
    fill: RISK_COLORS[risk] || "#6b7280",
  })) : [];

  const districtChartData = stats ? Object.entries(stats.byDistrict || {})
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 8)
    .map(([district, count]) => ({ district, count })) : [];

  const conditionChartData = stats ? Object.entries(stats.byCondition || {})
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 6)
    .map(([condition, count]) => ({ condition: condition.split(" ")[0], count, fullName: condition })) : [];

  const exportCSV = () => {
    const headers = ["ID", "Name", "Age", "Gender", "District", "Complaint", "Risk Level", "Recommendation", "CHW", "Date"];
    const rows = records.map(r => [
      r.id, r.patientName, r.patientAge, r.patientGender, r.district, r.chiefComplaint,
      r.riskLevel, `"${r.recommendation}"`, r.chwName, new Date(r.createdAt).toLocaleDateString()
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "sasthyasetu-triage-data.csv"; a.click();
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">NGO Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Aggregate health intelligence across all CHWs and districts</p>
          </div>
          <Button onClick={exportCSV} variant="outline" className="gap-2 border-teal-200 text-teal-700 hover:bg-teal-50" data-testid="btn-export-csv">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Patients", value: stats?.total || 0, icon: Users, color: "text-teal-600", bg: "bg-teal-50" },
            { label: "Critical Cases", value: stats?.byRisk?.critical || 0, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
            { label: "Districts", value: Object.keys(stats?.byDistrict || {}).length, icon: Map, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Conditions Found", value: Object.keys(stats?.byCondition || {}).length, icon: Activity, color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className="border-0 shadow-sm stat-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className={`text-2xl font-bold ${color}`} data-testid={`admin-stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid sm:grid-cols-3 gap-5">
          {/* Risk distribution pie */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-700">Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {riskChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={riskChartData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, count }) => `${name}: ${count}`}>
                      {riskChartData.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </CardContent>
          </Card>

          {/* District bar chart */}
          <Card className="border-0 shadow-sm sm:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-700">Patients by District</CardTitle>
            </CardHeader>
            <CardContent>
              {districtChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={districtChartData} margin={{ left: -20 }}>
                    <XAxis dataKey="district" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Top Conditions */}
        {conditionChartData.length > 0 && (
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-700 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" /> Most Common Conditions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {conditionChartData.map((c, i) => (
                  <div key={c.fullName} className="flex items-center gap-3" data-testid={`condition-row-${i}`}>
                    <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{c.fullName}</p>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                        <div className="h-1.5 rounded-full bg-teal-500"
                          style={{ width: `${Math.round((c.count / (conditionChartData[0]?.count || 1)) * 100)}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 flex-shrink-0">{c.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent records table */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-gray-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" /> Recent Records
            </CardTitle>
            <span className="text-xs text-muted-foreground">{records.length} total</span>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-72">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Patient</th>
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">District</th>
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Complaint</th>
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Risk</th>
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">CHW</th>
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {records.slice(0, 25).map(r => (
                      <tr key={r.id} className="hover:bg-teal-50 transition-colors" data-testid={`admin-row-${r.id}`}>
                        <td className="p-3 font-medium text-gray-900">{r.patientName}</td>
                        <td className="p-3 text-muted-foreground hidden sm:table-cell">{r.district}</td>
                        <td className="p-3 text-muted-foreground">{r.chiefComplaint}</td>
                        <td className="p-3">
                          <Badge className={`text-xs ${r.riskLevel === "critical" ? "bg-red-100 text-red-700 border-red-300" :
                            r.riskLevel === "high" ? "bg-orange-100 text-orange-700 border-orange-300" :
                            r.riskLevel === "medium" ? "bg-amber-100 text-amber-700 border-amber-300" :
                            "bg-emerald-100 text-emerald-700 border-emerald-300"}`}>
                            {r.riskLevel}
                          </Badge>
                        </td>
                        <td className="p-3 text-muted-foreground hidden md:table-cell">{r.chwName}</td>
                        <td className="p-3 text-muted-foreground hidden lg:table-cell text-xs">
                          {new Date(r.createdAt).toLocaleDateString("en-BD")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* WHO Benchmark */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-teal-50 to-emerald-50">
          <CardContent className="p-5">
            <p className="text-sm font-semibold text-teal-800 mb-3">WHO Benchmark Comparison — Bangladesh</p>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="p-3 bg-white rounded-lg">
                <p className="text-xs text-muted-foreground">Physicians per 10,000</p>
                <div className="flex items-end gap-2 mt-1">
                  <p className="text-lg font-bold text-red-600">7</p>
                  <p className="text-xs text-muted-foreground mb-0.5">vs WHO target: 44.5</p>
                </div>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="text-xs text-muted-foreground">UHC Service Coverage Index</p>
                <div className="flex items-end gap-2 mt-1">
                  <p className="text-lg font-bold text-amber-600">57%</p>
                  <p className="text-xs text-muted-foreground mb-0.5">vs target: 80%</p>
                </div>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="text-xs text-muted-foreground">Mental Health Treatment Gap</p>
                <div className="flex items-end gap-2 mt-1">
                  <p className="text-lg font-bold text-red-600">70%+</p>
                  <p className="text-xs text-muted-foreground mb-0.5">untreated in LMICs</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-teal-600 mt-3">Source: WHO Global Health Observatory · DGHS Bangladesh 2025</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
