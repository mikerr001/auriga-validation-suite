import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Activity, BarChart2, CheckCircle, Database, LayoutDashboard, Shield, AlertTriangle, Milestone } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Observatory", icon: LayoutDashboard },
    { href: "/validation-runs", label: "Validation Runs", icon: CheckCircle },
    { href: "/metrics", label: "Metrics Engine", icon: BarChart2 },
    { href: "/field-trials", label: "Field Trials", icon: Activity },
    { href: "/accessibility", label: "Accessibility", icon: Shield },
    { href: "/research-debt", label: "Research Debt", icon: AlertTriangle },
    { href: "/regression", label: "Regression", icon: Database },
    { href: "/readiness", label: "Readiness Level", icon: Milestone },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      <aside className="w-full md:w-64 bg-sidebar border-r border-border shrink-0 flex flex-col">
        <div className="p-4 border-b border-sidebar-border">
          <h1 className="text-sidebar-foreground font-bold tracking-tight text-lg uppercase font-mono">
            Auriga Core
          </h1>
          <p className="text-sidebar-foreground/60 text-xs font-mono uppercase tracking-wider mt-1">
            Validation Suite
          </p>
        </div>
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
