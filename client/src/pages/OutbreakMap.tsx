import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, Map, Activity, ExternalLink } from "lucide-react";
import type { OutbreakReport } from "@shared/schema";

// Bangladesh divisions with approximate relative positions for SVG map
const DIVISIONS = [
  { name: "Rangpur",    x: 285, y: 85,  id: "rangpur" },
  { name: "Mymensingh", x: 380, y: 175, id: "mymensingh" },
  { name: "Sylhet",     x: 460, y: 200, id: "sylhet" },
  { name: "Rajshahi",   x: 240, y: 200, id: "rajshahi" },
  { name: "Dhaka",      x: 360, y: 275, id: "dhaka" },
  { name: "Khulna",     x: 245, y: 345, id: "khulna" },
  { name: "Barisal",    x: 360, y: 370, id: "barisal" },
  { name: "Chittagong", x: 460, y: 330, id: "chittagong" },
];

const SEVERITY_COLOR: Record<string, { fill: string; ring: string; badge: string }> = {
  high:     { fill: "#ef4444", ring: "#fca5a5", badge: "bg-red-100 text-red-700 border-red-300" },
  moderate: { fill: "#f59e0b", ring: "#fcd34d", badge: "bg-amber-100 text-amber-700 border-amber-300" },
  low:      { fill: "#10b981", ring: "#6ee7b7", badge: "bg-emerald-100 text-emerald-700 border-emerald-300" },
};

export default function OutbreakMap() {
  const { data: outbreaks = [], isLoading } = useQuery<OutbreakReport[]>({
    queryKey: ["/api/outbreak"],
    queryFn: () => apiRequest("GET", "/api/outbreak").then(r => r.json()),
  });

  // Aggregate by district
  const byDistrict: Record<string, { total: number; diseases: string[]; maxSeverity: string }> = {};
  for (const o of outbreaks) {
    if (!byDistrict[o.district]) {
      byDistrict[o.district] = { total: 0, diseases: [], maxSeverity: "low" };
    }
    byDistrict[o.district].total += o.caseCount;
    if (!byDistrict[o.district].diseases.includes(o.disease)) {
      byDistrict[o.district].diseases.push(o.disease);
    }
    if (o.severity === "high") byDistrict[o.district].maxSeverity = "high";
    else if (o.severity === "moderate" && byDistrict[o.district].maxSeverity !== "high") {
      byDistrict[o.district].maxSeverity = "moderate";
    }
  }

  // Disease summary
  const diseaseSummary: Record<string, number> = {};
  for (const o of outbreaks) {
    diseaseSummary[o.disease] = (diseaseSummary[o.disease] || 0) + o.caseCount;
  }

  const topDiseases = Object.entries(diseaseSummary)
    .sort((a, b) => b[1] - a[1]).slice(0, 5);

  const totalCases = outbreaks.reduce((s, o) => s + o.caseCount, 0);
  const highCount = outbreaks.filter(o => o.severity === "high").length;

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Map className="w-5 h-5 text-teal-600" /> Outbreak Surveillance
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Real-time disease monitoring across Bangladesh</p>
          </div>
          <Badge variant="outline" className="text-xs text-teal-600 border-teal-200 gap-1">
            <span className="live-dot w-2 h-2 rounded-full bg-teal-500 inline-block" />
            Live Data
          </Badge>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-teal-700">{totalCases}</p>
              <p className="text-xs text-muted-foreground">Total Cases Tracked</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">{highCount}</p>
              <p className="text-xs text-muted-foreground">High Severity Reports</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">{Object.keys(diseaseSummary).length}</p>
              <p className="text-xs text-muted-foreground">Diseases Monitored</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* SVG Map */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-700">Bangladesh Division Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-slate-100 rounded-xl overflow-hidden" style={{ height: 420 }}>
                <svg viewBox="0 0 580 480" className="w-full h-full">
                  {/* Background */}
                  <rect width="580" height="480" fill="#f0fdf4" rx="12" />

                  {/* Bay of Bengal */}
                  <ellipse cx="380" cy="440" rx="160" ry="40" fill="#bae6fd" opacity="0.6" />
                  <text x="340" y="445" fontSize="10" fill="#0284c7" fontFamily="Inter, sans-serif">Bay of Bengal</text>

                  {/* India borders (simplified) */}
                  <path d="M200,60 L220,80 L200,120 L180,160 L200,200 L180,240 L200,300 L220,340 L240,380 L280,420"
                    stroke="#d1d5db" strokeWidth="1" fill="none" strokeDasharray="4,4" />
                  <path d="M200,60 L260,40 L320,50 L380,60 L440,80 L500,120 L520,180 L500,240"
                    stroke="#d1d5db" strokeWidth="1" fill="none" strokeDasharray="4,4" />

                  {/* Country area fill */}
                  <path d="M220,70 L300,55 L380,65 L450,85 L500,125 L510,185 L490,240 L470,300 L450,340 L400,380 L360,400 L300,410 L260,400 L230,380 L210,340 L195,300 L185,250 L195,200 L185,160 L200,120 Z"
                    fill="#dcfce7" stroke="#86efac" strokeWidth="1.5" />

                  {/* Division markers */}
                  {DIVISIONS.map(div => {
                    const d = byDistrict[div.name];
                    const sev = d?.maxSeverity || "low";
                    const sc = SEVERITY_COLOR[sev];
                    const radius = d ? Math.min(8 + Math.sqrt(d.total) * 0.8, 24) : 8;

                    return (
                      <g key={div.id} data-testid={`map-div-${div.id}`}>
                        {/* Pulse ring for high */}
                        {sev === "high" && (
                          <circle cx={div.x} cy={div.y} r={radius + 6} fill={sc.ring} opacity="0.4">
                            <animate attributeName="r" values={`${radius}; ${radius + 10}; ${radius}`} dur="2s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.4; 0; 0.4" dur="2s" repeatCount="indefinite" />
                          </circle>
                        )}
                        <circle cx={div.x} cy={div.y} r={radius} fill={sc.fill} opacity="0.85" stroke="white" strokeWidth="2" />
                        <text x={div.x} y={div.y - radius - 4} textAnchor="middle" fontSize="9.5"
                          fontWeight="600" fill="#374151" fontFamily="Inter, sans-serif">
                          {div.name}
                        </text>
                        {d && (
                          <text x={div.x} y={div.y + 4} textAnchor="middle" fontSize="8"
                            fontWeight="700" fill="white" fontFamily="Inter, sans-serif">
                            {d.total}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Legend */}
                <div className="absolute bottom-3 left-3 flex flex-col gap-1">
                  {[
                    { label: "High Severity", color: "#ef4444" },
                    { label: "Moderate", color: "#f59e0b" },
                    { label: "Low / None", color: "#10b981" },
                  ].map(({ label, color }) => (
                    <div key={label} className="flex items-center gap-1.5 text-xs text-gray-700">
                      <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Disease breakdown */}
          <div className="space-y-4">
            {/* Top diseases */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-700 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-teal-600" /> Disease Burden
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {isLoading ? (
                  <p className="text-sm text-muted-foreground">Loading...</p>
                ) : topDiseases.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No outbreak data yet.</p>
                ) : (
                  topDiseases.map(([disease, count]) => {
                    const pct = Math.round((count / totalCases) * 100);
                    return (
                      <div key={disease} data-testid={`disease-${disease.toLowerCase()}`}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-800">{disease}</span>
                          <span className="text-muted-foreground">{count} cases ({pct}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="h-2 rounded-full bg-teal-500 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* District alerts */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> District Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {Object.entries(byDistrict)
                    .sort((a, b) => b[1].total - a[1].total)
                    .map(([district, data]) => {
                      const sc = SEVERITY_COLOR[data.maxSeverity];
                      return (
                        <div key={district} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 hover:bg-teal-50 transition-colors"
                          data-testid={`district-alert-${district.toLowerCase()}`}>
                          <Activity className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-800">{district}</p>
                            <p className="text-xs text-muted-foreground">{data.diseases.join(", ")}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">{data.total}</p>
                            <Badge className={`text-xs ${sc.badge}`}>{data.maxSeverity}</Badge>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>

            {/* WHO data source */}
            <Card className="border-0 shadow-sm bg-teal-50">
              <CardContent className="p-4 flex items-start gap-3">
                <ExternalLink className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-teal-800">Data Sources</p>
                  <p className="text-xs text-teal-600 mt-0.5">WHO GHO API · disease.sh · DGHS Bangladesh surveillance data. Updated in real-time as CHWs submit reports.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
