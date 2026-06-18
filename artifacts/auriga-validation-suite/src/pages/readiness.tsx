import { useGetReadinessReport } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Circle, AlertCircle } from "lucide-react";

export function Readiness() {
  const { data: report, isLoading } = useGetReadinessReport();

  if (isLoading || !report) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Readiness Level</h1>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  const levels = ["prototype", "alpha", "beta", "pilot", "production", "research_complete"];
  const currentIndex = levels.indexOf(report.currentLevel);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Readiness Level</h1>
          <p className="text-muted-foreground text-sm mt-1">Current validation tier and progression criteria.</p>
        </div>
      </div>

      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="relative">
            <div className="absolute top-1/2 left-0 w-full h-1 -translate-y-1/2 bg-muted rounded-full" />
            <div className="relative flex justify-between">
              {levels.map((level, idx) => {
                const isPast = idx < currentIndex;
                const isCurrent = idx === currentIndex;
                return (
                  <div key={level} className="flex flex-col items-center gap-2 z-10 w-24">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                      isCurrent ? 'bg-primary border-primary text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)]' :
                      isPast ? 'bg-primary/20 border-primary text-primary' :
                      'bg-background border-muted text-muted-foreground'
                    }`}>
                      {isPast ? <CheckCircle2 className="w-5 h-5" /> : <div className="font-mono text-xs">{idx + 1}</div>}
                    </div>
                    <span className={`text-[10px] font-mono uppercase text-center ${isCurrent ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                      {level.replace('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase">Promotion Criteria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              {report.criteria.validationRunsPassed ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
              <span className="text-sm font-mono">Validation Runs Passed</span>
            </div>
            <div className="flex items-center gap-3">
              {report.criteria.fieldTrialsCompleted ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
              <span className="text-sm font-mono">Field Trials Completed</span>
            </div>
            <div className="flex items-center gap-3">
              {report.criteria.regressionsFree ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-destructive" />}
              <span className="text-sm font-mono">No Active Regressions</span>
            </div>
            <div className="flex items-center gap-3">
              {report.criteria.researchDebtCritical === 0 ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-destructive" />}
              <span className="text-sm font-mono">Zero Critical Debt ({report.criteria.researchDebtCritical} open)</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase">Level History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted before:to-transparent">
              {report.levelHistory.map((item, idx) => (
                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-primary bg-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10" />
                  <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] p-3 border rounded-md bg-card">
                    <div className="font-mono text-xs font-bold uppercase">{item.level.replace('_', ' ')}</div>
                    <div className="text-[10px] text-muted-foreground font-mono mt-1">{new Date(item.setAt).toLocaleDateString()}</div>
                    {item.notes && <div className="text-xs text-muted-foreground mt-2">{item.notes}</div>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
