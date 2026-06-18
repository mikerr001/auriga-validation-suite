import { useListValidationRuns, useGetValidationRunStats, useCreateValidationRun, useDeleteValidationRun, getListValidationRunsQueryKey, getGetValidationRunStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export function ValidationRuns() {
  const { data: runs, isLoading: isRunsLoading } = useListValidationRuns();
  const { data: stats, isLoading: isStatsLoading } = useGetValidationRunStats();
  const createRun = useCreateValidationRun();
  const deleteRun = useDeleteValidationRun();
  const queryClient = useQueryClient();

  const handleCreate = () => {
    createRun.mutate(
      { data: { name: "New Validation Run", type: "unit", status: "pending" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListValidationRunsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetValidationRunStatsQueryKey() });
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteRun.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListValidationRunsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetValidationRunStatsQueryKey() });
        }
      }
    );
  };

  if (isRunsLoading || isStatsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Validation Runs</h1>
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Validation Runs</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage and track validation execution cycles.</p>
        </div>
        <Button onClick={handleCreate} size="sm" className="font-mono uppercase">
          <Plus className="w-4 h-4 mr-2" /> New Run
        </Button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-xs font-mono uppercase text-muted-foreground">Total Runs</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-mono font-bold">{stats.totalRuns}</div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-xs font-mono uppercase text-muted-foreground">Pass Rate</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-mono font-bold">{(stats.passRate * 100).toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase">Execution History</CardTitle>
        </CardHeader>
        <CardContent>
          {runs?.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">No validation runs found.</div>
          ) : (
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground">ID</th>
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground">Name</th>
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground">Type</th>
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground">Status</th>
                    <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground">Rate</th>
                    <th className="h-10 px-4 text-right font-mono font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {runs?.map(run => (
                    <tr key={run.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="p-4 font-mono">#{run.id}</td>
                      <td className="p-4 font-medium">{run.name}</td>
                      <td className="p-4">
                        <Badge variant="outline" className="font-mono text-[10px] uppercase">{run.type}</Badge>
                      </td>
                      <td className="p-4">
                        <Badge variant={run.status === 'passed' ? 'default' : run.status === 'failed' ? 'destructive' : 'secondary'} className="font-mono text-[10px] uppercase">
                          {run.status}
                        </Badge>
                      </td>
                      <td className="p-4 font-mono">{run.passRate ? `${(run.passRate * 100).toFixed(0)}%` : '-'}</td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(run.id)}>
                          <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                        </Button>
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
