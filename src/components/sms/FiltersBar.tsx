import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COURSES, YEARS } from "@/api/studentApi";

type Props = {
  search: string;
  course: string;
  year: string;
  onChange: (next: { search?: string; course?: string; year?: string }) => void;
  onReset: () => void;
};

export function FiltersBar({ search, course, year, onChange, onReset }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm md:flex-row md:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by name, email, admission no…"
          className="pl-9"
        />
      </div>

      <Select value={course || "all"} onValueChange={(v) => onChange({ course: v === "all" ? "" : v })}>
        <SelectTrigger className="md:w-56">
          <SelectValue placeholder="All courses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All courses</SelectItem>
          {COURSES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={year || "all"} onValueChange={(v) => onChange({ year: v === "all" ? "" : v })}>
        <SelectTrigger className="md:w-36">
          <SelectValue placeholder="All years" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All years</SelectItem>
          {YEARS.map((y) => (
            <SelectItem key={y} value={String(y)}>
              Year {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button variant="ghost" onClick={onReset} className="gap-1.5">
        <X className="h-4 w-4" /> Reset
      </Button>
    </div>
  );
}
