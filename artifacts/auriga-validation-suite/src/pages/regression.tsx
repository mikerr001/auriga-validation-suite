import { useListRegressionTests } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export function Regression() {
  const { data: tests, isLoading } = useListRegressionTests();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Regression Testing</h1>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Regression Testing</h1>
          <p className="text-muted-foreground text-sm mt-1">Cross-version metric comparison and anomaly detection.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase">Test Results</CardTitle>
        </CardHeader>
        <CardContent>
          {tests?.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">No regression tests found.</div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground whitespace-nowrap">Metric</th>
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground whitespace-nowrap">Version</th>
                    <th className="h-10 px-4 text-right font-mono font-medium text-muted-foreground whitespace-nowrap">Current</th>
                    <th className="h-10 px-4 text-right font-mono font-medium text-muted-foreground whitespace-nowrap">Baseline</th>
                    <th className="h-10 px-4 text-right font-mono font-medium text-muted-foreground whitespace-nowrap">Delta</th>
                    <th className="h-10 px-4 text-center font-mono font-medium text-muted-foreground whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tests?.map(test => (
                    <tr key={test.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="p-4 font-mono font-medium">{test.metricType}</td>
                      <td className="p-4 font-mono text-muted-foreground">{test.currentVersion}</td>
                      <td className="p-4 text-right font-mono">{test.currentValue.toFixed(3)}</td>
                      <td className="p-4 text-right font-mono">{test.baselineValue.toFixed(3)}</td>
                      <td className={`p-4 text-right font-mono ${(test.deltaFromBaseline || 0) < 0 ? 'text-destructive' : 'text-emerald-500'}`}>
                        {(test.deltaFromBaseline || 0) > 0 ? '+' : ''}{(test.deltaFromBaseline || 0).toFixed(3)}
                      </td>
                      <td className="p-4 text-center">
                        {test.regressionDetected ? (
                          <Badge variant="destructive" className="font-mono text-[10px] uppercase">Regression</Badge>
                        ) : (
                          <Badge variant="outline" className="font-mono text-[10px] uppercase text-emerald-500 border-emerald-500">Stable</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
