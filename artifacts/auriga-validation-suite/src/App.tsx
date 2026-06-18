import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { Dashboard } from "@/pages/dashboard";
import { ValidationRuns } from "@/pages/validation-runs";
import { Metrics } from "@/pages/metrics";
import { FieldTrials } from "@/pages/field-trials";
import { Accessibility } from "@/pages/accessibility";
import { ResearchDebt } from "@/pages/research-debt";
import { Regression } from "@/pages/regression";
import { Readiness } from "@/pages/readiness";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/validation-runs" component={ValidationRuns} />
        <Route path="/metrics" component={Metrics} />
        <Route path="/field-trials" component={FieldTrials} />
        <Route path="/accessibility" component={Accessibility} />
        <Route path="/research-debt" component={ResearchDebt} />
        <Route path="/regression" component={Regression} />
        <Route path="/readiness" component={Readiness} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
