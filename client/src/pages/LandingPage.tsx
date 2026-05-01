import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, MapPin, Shield, Zap, Globe, Heart, ArrowRight, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useEffect } from "react";

const stats = [
  { value: "170M+", label: "Bangladeshis underserved", icon: Users, color: "text-teal-600" },
  { value: "7", label: "Doctors per 10,000 people", icon: Activity, color: "text-amber-600" },
  { value: "70%", label: "Mental health gap in LMICs", icon: Heart, color: "text-rose-600" },
  { value: "100K+", label: "CHWs who can use this", icon: Shield, color: "text-emerald-600" },
];

const features = [
  {
    icon: Zap,
    title: "AI Triage in Seconds",
    desc: "Community health workers enter patient symptoms — our AI engine scores risk and recommends action in under 10 seconds.",
    color: "bg-teal-50 text-teal-600",
  },
  {
    icon: Globe,
    title: "Outbreak Early Warning",
    desc: "Real-time disease surveillance across all 8 divisions of Bangladesh. Spot dengue and malaria clusters before they spread.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Shield,
    title: "WHO-Aligned Protocols",
    desc: "Every recommendation follows WHO SMART Guidelines and Bangladesh DGDA protocols — clinically validated, not guesswork.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: MapPin,
    title: "Works Offline",
    desc: "Designed for CHWs in rural areas with limited connectivity. Syncs when internet is available.",
    color: "bg-sky-50 text-sky-600",
  },
];

const sdgTargets = [
  "SDG 3.4 — Mental health & well-being",
  "SDG 3.8 — Universal health coverage",
  "SDG 3.1 — Maternal mortality reduction",
  "SDG 3.d — Health risk early warning",
];

export default function LandingPage() {
  const { data: dbStats } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: () => apiRequest("GET", "/api/stats").then(r => r.json()),
  });

  // Seed demo data on first visit
  useEffect(() => {
    fetch("/api/seed", { method: "POST" }).catch(() => {});
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="hero-gradient text-white py-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 w-60 h-60 rounded-full bg-white blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex items-center gap-2 mb-6">
            <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
              <span className="live-dot inline-block w-2 h-2 rounded-full bg-green-300 mr-2" />
              GNEC Hackathon 2025 — SDG 3
            </Badge>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            SasthyaSetu<br />
            <span className="text-emerald-200 text-2xl sm:text-3xl font-medium bengali">স্বাস্থ্য সেতু — Health Bridge</span>
          </h1>

          <p className="text-lg sm:text-xl text-teal-50 mb-8 max-w-2xl leading-relaxed">
            AI-powered clinical decision support for community health workers in Bangladesh. 
            Bridge the gap between 170 million underserved people and the care they deserve.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/intake">
              <Button size="lg" className="bg-white text-teal-700 hover:bg-teal-50 font-semibold gap-2" data-testid="hero-cta-triage">
                Start Patient Triage <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/admin">
              <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10 gap-2" data-testid="hero-cta-dashboard">
                View Dashboard <LayoutDashboard className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats bar */}
      <section className="bg-white border-b py-4 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ value, label, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-3 stat-card p-3 rounded-lg bg-gray-50">
              <Icon className={`w-6 h-6 ${color} flex-shrink-0`} />
              <div>
                <p className={`text-xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-muted-foreground leading-tight">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DB Stats */}
      {dbStats && dbStats.total > 0 && (
        <section className="bg-teal-50 border-b py-6 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-6 justify-center">
            <div className="text-center">
              <p className="text-3xl font-bold text-teal-700" data-testid="stat-total">{dbStats.total}</p>
              <p className="text-sm text-teal-600">Patients Triaged</p>
            </div>
            <div className="w-px h-12 bg-teal-200 hidden sm:block" />
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{dbStats.byRisk?.critical || 0}</p>
              <p className="text-sm text-red-500">Critical Cases</p>
            </div>
            <div className="w-px h-12 bg-teal-200 hidden sm:block" />
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-600">{dbStats.byRisk?.high || 0}</p>
              <p className="text-sm text-amber-500">High Risk Cases</p>
            </div>
            <div className="w-px h-12 bg-teal-200 hidden sm:block" />
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-600">{Object.keys(dbStats.byDistrict || {}).length}</p>
              <p className="text-sm text-emerald-600">Districts Covered</p>
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">How SasthyaSetu Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A complete health intelligence platform designed for frontline workers — from village to district level.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <Card key={title} className="stat-card border-0 shadow-sm">
                <CardContent className="p-6 flex gap-4">
                  <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SDG Targets */}
      <section className="py-14 px-4 sm:px-6 bg-gradient-to-br from-teal-50 to-emerald-50">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <Badge className="bg-teal-100 text-teal-700 border-teal-200 mb-4">UN Sustainable Development Goals</Badge>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Addressing SDG 3 at Scale</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              SasthyaSetu directly targets four SDG 3 sub-goals, with a pathway to serve 
              Bangladesh's 100,000+ community health workers and reach 10M+ patients annually.
            </p>
            <div className="flex flex-col gap-3">
              {sdgTargets.map(t => (
                <div key={t} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-teal-600 flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-700">{t}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Bangladesh Context</p>
                <p className="text-sm text-gray-700">Only <strong>7 physicians per 10,000</strong> people. BRAC alone has <strong>100,000+ Shasthya Shebikas</strong> (community health workers) — SasthyaSetu is built for them.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Global Scalability</p>
                <p className="text-sm text-gray-700">The same model works in <strong>Nigeria, Ethiopia, Myanmar</strong> — any LMIC with a CHW network. Language swap, deploy, scale.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground uppercase font-semibold mb-1">Free APIs Used</p>
                <p className="text-sm text-gray-700"><strong>WHO GHO · disease.sh · OpenFDA · HAPI FHIR · Infermedica</strong> — 100% open-source stack, zero licensing cost.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-4 sm:px-6 bg-white border-t">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Ready to triage a patient?</h2>
          <p className="text-muted-foreground mb-6">Start with a new intake form — get AI-powered triage results in seconds.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/intake">
              <Button size="lg" className="bg-teal-600 hover:bg-teal-700 gap-2" data-testid="cta-intake">
                New Patient Intake <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/map">
              <Button size="lg" variant="outline" className="border-teal-200 text-teal-700 hover:bg-teal-50" data-testid="cta-map">
                View Outbreak Map
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-6 px-4 text-center text-sm text-muted-foreground">
        <p>SasthyaSetu © 2025 — Built for GNEC Hackathon · SDG 3: Good Health and Well-being</p>
        <p className="mt-1">Data sources: WHO GHO · disease.sh · OpenFDA · HAPI FHIR</p>
      </footer>
    </div>
  );
}

// Fix missing import
function LayoutDashboard({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/>
      <rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>
    </svg>
  );
}
