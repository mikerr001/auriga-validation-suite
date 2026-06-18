import { useGetObservatoryDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Activity, Database, CheckCircle, XCircle } from "lucide-react";

export function Dashboard() {
  const { data: dashboard, isLoading } = useGetObservatoryDashboard();

  if (isLoading || !dashboard) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Observatory</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-lg" />
          <Skeleton className="h-32 rounded-lg" />
          <Skeleton className="h-32 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Observatory</h1>
          <p className="text-muted-foreground text-sm mt-1">Live system health and validation telemetry.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${dashboard.systemHealth.status === 'healthy' ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span className="font-mono text-sm font-bold uppercase tracking-wider">{dashboard.systemHealth.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-mono uppercase text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4" /> System Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-mono font-bold">{dashboard.systemHealth.overallScore.toFixed(1)}</div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-mono uppercase text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Open Debt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-mono font-bold">{dashboard.openResearchDebt.length}</div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-mono uppercase text-muted-foreground flex items-center gap-2">
              <XCircle className="w-4 h-4" /> Recent Failures
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-mono font-bold text-destructive">{dashboard.recentFailures.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase">Recent Failures</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.recentFailures.length === 0 ? (
              <div className="text-sm text-muted-foreground py-4 text-center">No recent failures.</div>
            ) : (
              <div className="space-y-4">
                {dashboard.recentFailures.map(f => (
                  <div key={f.id} className="flex justify-between items-center p-3 border rounded-md">
                    <div>
                      <div className="font-medium text-sm">{f.name}</div>
                      <div className="text-xs text-muted-foreground font-mono mt-1">{f.type}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(f.failedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase">Metric Regressions</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.metricRegressions.length === 0 ? (
              <div className="text-sm text-muted-foreground py-4 text-center">No active regressions.</div>
            ) : (
              <div className="space-y-4">
                {dashboard.metricRegressions.map(r => (
                  <div key={r.id} className="flex justify-between items-center p-3 border rounded-md">
                    <div>
                      <div className="font-medium text-sm font-mono">{r.metricType}</div>
                      <div className="text-xs text-destructive font-mono mt-1">Δ {r.deltaFromBaseline > 0 ? '+' : ''}{r.deltaFromBaseline.toFixed(2)}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(r.detectedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
