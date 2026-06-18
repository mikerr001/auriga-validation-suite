import { useListMetrics, useGetMetricsSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export function Metrics() {
  const { data: metrics, isLoading: isMetricsLoading } = useListMetrics();
  const { data: summary, isLoading: isSummaryLoading } = useGetMetricsSummary();

  if (isMetricsLoading || isSummaryLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Metrics Engine</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-mono uppercase tracking-tight">Metrics Engine</h1>
          <p className="text-muted-foreground text-sm mt-1">Continuous telemetry of guidance and accuracy performance.</p>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {summary.byType.map(stat => (
            <Card key={stat.metricType} className="border-border">
              <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                <CardTitle className="text-xs font-mono uppercase text-muted-foreground truncate" title={stat.metricType}>
                  {stat.metricType.replace('_', ' ')}
                </CardTitle>
                <Badge variant="outline" className="font-mono text-[10px]">{stat.count} samples</Badge>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-bold">{stat.average.toFixed(2)}</span>
                  <span className="text-xs font-mono text-muted-foreground">{stat.unit}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {summary?.recentTrend && summary.recentTrend.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase">Global Accuracy Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={summary.recentTrend}>
                  <XAxis dataKey="date" tick={{fontSize: 12, fontFamily: 'monospace'}} stroke="currentColor" className="text-muted-foreground" />
                  <YAxis tick={{fontSize: 12, fontFamily: 'monospace'}} stroke="currentColor" className="text-muted-foreground" />
                  <Tooltip contentStyle={{backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', fontFamily: 'monospace', fontSize: '12px'}} />
                  <Line type="monotone" dataKey="avgValue" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase">Raw Telemetry</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground whitespace-nowrap">Time</th>
                  <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground whitespace-nowrap">Type</th>
                  <th className="h-10 px-4 text-right font-mono font-medium text-muted-foreground whitespace-nowrap">Value</th>
                  <th className="h-10 px-4 text-left font-mono font-medium text-muted-foreground whitespace-nowrap">Env</th>
                </tr>
              </thead>
              <tbody>
                {metrics?.slice(0, 20).map(m => (
                  <tr key={m.id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="p-3 font-mono text-xs whitespace-nowrap">{new Date(m.createdAt).toISOString()}</td>
                    <td className="p-3">
                      <Badge variant="secondary" className="font-mono text-[10px] uppercase whitespace-nowrap">
                        {m.metricType.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-3 text-right font-mono whitespace-nowrap">{m.value.toFixed(3)} <span className="text-muted-foreground">{m.unit}</span></td>
                    <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">{m.environment || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
