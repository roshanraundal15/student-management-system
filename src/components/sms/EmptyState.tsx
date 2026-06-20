import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ onAdd, filtered }: { onAdd: () => void; filtered: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <GraduationCap className="h-8 w-8" />
      </div>
      <h3 className="font-display text-lg font-semibold text-foreground">
        {filtered ? "No students match your filters" : "No students yet"}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {filtered
          ? "Try adjusting the search or clearing the filters to see more results."
          : "Add your first student to start building your roster."}
      </p>
      {!filtered && (
        <Button onClick={onAdd} className="mt-5">
          Add Student
        </Button>
      )}
    </div>
  );
}
