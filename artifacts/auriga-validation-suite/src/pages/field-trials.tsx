import { useListFieldTrials, useGetFieldTrialStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function FieldTrials() {
  const { data: trials, isLoading: isTrialsLoading } = useListFieldTrials();
  const { data: stats, isLoading: isStatsLoading } = useGetFieldTrialStats();

  if (isTrialsLoading || isStatsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Field Trials</h1>
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Field Trials</h1>
          <p className="text-muted-foreground text-sm mt-1">Human-in-the-loop validation sessions.</p>
        </div>
        <Button size="sm" className="font-mono uppercase">
          <Plus className="w-4 h-4 mr-2" /> Schedule Trial
        </Button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-xs font-mono uppercase text-muted-foreground">Participants</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-mono font-bold">{stats.totalParticipants}</div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-xs font-mono uppercase text-muted-foreground">Completed Trials</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-mono font-bold">{stats.completedTrials}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase">Trial Register</CardTitle>
        </CardHeader>
        <CardContent>
          {trials?.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">No field trials scheduled.</div>
          ) : (
            <div className="grid gap-4">
              {trials?.map(trial => (
                <div key={trial.id} className="border p-4 rounded-md flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">{trial.name}</span>
                      <Badge variant={trial.status === 'active' ? 'default' : 'secondary'} className="font-mono text-[10px] uppercase">
                        {trial.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground flex gap-3 font-mono">
                      <span>{trial.environment}</span>
                      <span>•</span>
                      <span>{trial.participantCount} subjects</span>
                      {trial.location && (
                        <>
                          <span>•</span>
                          <span>{trial.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <Button variant="outline" size="sm" className="font-mono uppercase text-xs">View Data</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
