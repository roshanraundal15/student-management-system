import { Card } from "@/components/ui/card";
import { Users, GraduationCap, TrendingUp } from "lucide-react";

type Stats = {
  total: number;
  byCourse: { course: string; count: number }[];
  byYear: { year: number; count: number }[];
};

export function StatsRow({ stats, loading }: { stats?: Stats; loading?: boolean }) {
  const total = stats?.total ?? 0;
  const topCourses = (stats?.byCourse ?? []).slice(0, 3);
  const activeYears = stats?.byYear?.length ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card className="flex items-center gap-4 p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Total Students
          </p>
          <p className="font-display text-3xl font-bold text-foreground">
            {loading ? "—" : total.toLocaleString()}
          </p>
        </div>
      </Card>

      <Card className="p-5 md:col-span-2">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <GraduationCap className="h-4 w-4" /> Top courses
        </div>
        {topCourses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading…" : "No data yet."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {topCourses.map((c) => (
              <div
                key={c.course}
                className="rounded-lg border border-border bg-secondary/40 p-3"
              >
                <p className="truncate text-sm font-medium text-foreground">{c.course}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp className="h-3 w-3" /> {c.count} student{c.count === 1 ? "" : "s"}
                </p>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Active across {activeYears} year{activeYears === 1 ? "" : "s"}.
        </p>
      </Card>
    </div>
  );
}
