import { useListAccessibilityEvaluations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

export function Accessibility() {
  const { data: evaluations, isLoading } = useListAccessibilityEvaluations();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Accessibility Evaluations</h1>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Accessibility Evaluations</h1>
          <p className="text-muted-foreground text-sm mt-1">Qualitative metrics from user interactions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {evaluations?.map(ev => (
          <Card key={ev.id} className="border-border">
            <CardHeader className="py-3 px-4 border-b">
              <CardTitle className="text-sm font-mono uppercase flex justify-between items-center">
                <span>Subject: {ev.participantId}</span>
                <span className="text-xs text-muted-foreground">Trial: {ev.trialId}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span>Usability</span>
                  <span>{ev.usabilityScore}/10</span>
                </div>
                <Progress value={ev.usabilityScore * 10} className="h-1.5" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span>Cognitive Load</span>
                  <span>{ev.cognitiveLoadScore}/10</span>
                </div>
                <Progress value={ev.cognitiveLoadScore * 10} className="h-1.5" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span>Guidance Clarity</span>
                  <span>{ev.guidanceClarityScore}/10</span>
                </div>
                <Progress value={ev.guidanceClarityScore * 10} className="h-1.5" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span>Trustworthiness</span>
                  <span>{ev.trustworthinessScore}/10</span>
                </div>
                <Progress value={ev.trustworthinessScore * 10} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
        ))}

        {evaluations?.length === 0 && (
          <div className="col-span-full py-12 text-center text-sm text-muted-foreground border rounded-lg">
            No evaluations recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
