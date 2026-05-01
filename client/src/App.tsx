import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import LandingPage from "@/pages/LandingPage";
import CHWDashboard from "@/pages/CHWDashboard";
import IntakeForm from "@/pages/IntakeForm";
import TriageResult from "@/pages/TriageResult";
import OutbreakMap from "@/pages/OutbreakMap";
import AdminDashboard from "@/pages/AdminDashboard";
import NotFound from "@/pages/not-found";
import Navbar from "@/components/Navbar";

function AppRoutes() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/chw" component={CHWDashboard} />
        <Route path="/intake" component={IntakeForm} />
        <Route path="/result/:id" component={TriageResult} />
        <Route path="/map" component={OutbreakMap} />
        <Route path="/admin" component={AdminDashboard} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router hook={useHashLocation}>
        <AppRoutes />
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
