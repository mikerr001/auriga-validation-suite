import { useListResearchDebtItems } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export function ResearchDebt() {
  const { data: debtItems, isLoading } = useListResearchDebtItems();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Research Debt Register</h1>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Research Debt Register</h1>
          <p className="text-muted-foreground text-sm mt-1">Tracking methodological flaws, bias, and coverage gaps.</p>
        </div>
      </div>

      <div className="grid gap-4">
        {debtItems?.map(item => (
          <Card key={item.id} className={`border-l-4 ${item.severity === 'critical' ? 'border-l-destructive' : item.severity === 'high' ? 'border-l-orange-500' : 'border-l-border'}`}>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                <div className="space-y-2">
                  <h3 className="font-bold font-mono text-lg">{item.title}</h3>
                  {item.description && <p className="text-sm text-muted-foreground max-w-3xl">{item.description}</p>}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="outline" className="font-mono text-[10px] uppercase">
                      CAT: {item.category.replace('_', ' ')}
                    </Badge>
                    <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                      STATUS: {item.status.replace('_', ' ')}
                    </Badge>
                    {item.affectedMetrics && (
                      <Badge variant="outline" className="font-mono text-[10px] uppercase">
                        METRICS: {item.affectedMetrics}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="shrink-0">
                  <Badge variant={item.severity === 'critical' ? 'destructive' : 'default'} className="font-mono text-[10px] uppercase">
                    {item.severity} SEV
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {debtItems?.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground border rounded-lg">
            No research debt recorded.
          </div>
        )}
      </div>
    </div>
  );
}
