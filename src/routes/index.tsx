import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Plus, GraduationCap } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  createStudent,
  deleteStudent,
  extractErrorMessage,
  extractFieldErrors,
  getStats,
  getStudents,
  updateStudent,
  type Student,
} from "@/api/studentApi";

import { StatsRow } from "@/components/sms/StatsRow";
import { FiltersBar } from "@/components/sms/FiltersBar";
import { StudentsTable } from "@/components/sms/StudentsTable";
import { Pagination } from "@/components/sms/Pagination";
import { EmptyState } from "@/components/sms/EmptyState";
import { StudentFormModal } from "@/components/sms/StudentFormModal";
import { DeleteConfirmDialog } from "@/components/sms/DeleteConfirmDialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Student Management System" },
      {
        name: "description",
        content:
          "Admin dashboard to manage student records — add, edit, search, and filter your roster.",
      },
      { property: "og:title", content: "Student Management System" },
      {
        property: "og:description",
        content: "Polished admin panel for managing student records.",
      },
    ],
  }),
  component: Dashboard,
});

const LIMIT = 10;

function useDebounced<T>(value: T, ms = 350): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Dashboard() {
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounced(search);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, course, year]);

  const params = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      course: course || undefined,
      year: year || undefined,
      page,
      limit: LIMIT,
    }),
    [debouncedSearch, course, year, page],
  );

  const listQuery = useQuery({
    queryKey: ["students", params],
    queryFn: () => getStudents(params),
  });

  const statsQuery = useQuery({
    queryKey: ["stats"],
    queryFn: () => getStats(),
  });

  useEffect(() => {
    if (listQuery.error) toast.error(extractErrorMessage(listQuery.error));
  }, [listQuery.error]);
  useEffect(() => {
    if (statsQuery.error) toast.error(extractErrorMessage(statsQuery.error));
  }, [statsQuery.error]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [toDelete, setToDelete] = useState<Student | null>(null);

  function refresh() {
    qc.invalidateQueries({ queryKey: ["students"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
  }

  const createMut = useMutation({
    mutationFn: (fd: FormData) => createStudent(fd),
    onSuccess: (res) => {
      toast.success(`Student added · ${res.data.admission_no}`);
      setFormOpen(false);
      setEditing(null);
      setFieldErrors({});
      refresh();
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      toast.error(extractErrorMessage(err));
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, fd }: { id: Student["id"]; fd: FormData }) => updateStudent(id, fd),
    onSuccess: () => {
      toast.success("Student updated");
      setFormOpen(false);
      setEditing(null);
      setFieldErrors({});
      refresh();
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      toast.error(extractErrorMessage(err));
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: Student["id"]) => deleteStudent(id),
    onSuccess: () => {
      toast.success("Student deleted");
      setToDelete(null);
      refresh();
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err));
    },
  });

  function openAdd() {
    setEditing(null);
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(s: Student) {
    setEditing(s);
    setFieldErrors({});
    setFormOpen(true);
  }

  function handleSubmit(fd: FormData) {
    if (editing) updateMut.mutate({ id: editing.id, fd });
    else createMut.mutate(fd);
  }

  function reset() {
    setSearch("");
    setCourse("");
    setYear("");
    setPage(1);
  }

  const students = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const filtered = !!(debouncedSearch || course || year);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Student Management System
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage your institute's student roster.
              </p>
            </div>
          </div>
          <Button onClick={openAdd} size="lg" className="gap-1.5">
            <Plus className="h-4 w-4" /> Add Student
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <StatsRow stats={statsQuery.data?.data} loading={statsQuery.isLoading} />

        <FiltersBar
          search={search}
          course={course}
          year={year}
          onChange={(next) => {
            if (next.search !== undefined) setSearch(next.search);
            if (next.course !== undefined) setCourse(next.course);
            if (next.year !== undefined) setYear(next.year);
          }}
          onReset={reset}
        />

        {listQuery.isLoading ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
            Loading students…
          </div>
        ) : students.length === 0 ? (
          <EmptyState onAdd={openAdd} filtered={filtered} />
        ) : (
          <>
            <StudentsTable
              students={students}
              onEdit={openEdit}
              onDelete={(s) => setToDelete(s)}
            />
            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={setPage}
              />
            )}
          </>
        )}
      </main>

      <StudentFormModal
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
          setFieldErrors({});
        }}
        onSubmit={handleSubmit}
        submitting={createMut.isPending || updateMut.isPending}
        fieldErrors={fieldErrors}
      />

      <DeleteConfirmDialog
        open={!!toDelete}
        name={toDelete?.name}
        onCancel={() => setToDelete(null)}
        onConfirm={() => toDelete && deleteMut.mutate(toDelete.id)}
        loading={deleteMut.isPending}
      />
    </div>
  );
}
