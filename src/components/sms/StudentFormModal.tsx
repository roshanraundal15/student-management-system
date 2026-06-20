import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Upload, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  COURSES,
  GENDERS,
  YEARS,
  photoUrl,
  type Student,
} from "@/api/studentApi";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  mobile: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Mobile must be exactly 10 digits"),
  course: z.enum(COURSES as unknown as [string, ...string[]]),
  year: z.coerce.number().int().min(1).max(6),
  dob: z.date({ required_error: "Date of birth is required" }),
  gender: z.enum(GENDERS as unknown as [string, ...string[]]),
  address: z.string().trim().min(5, "Address is too short").max(500),
});

type FormValues = z.infer<typeof schema>;

export type StudentFormModalProps = {
  open: boolean;
  onClose: () => void;
  initial?: Student | null;
  submitting?: boolean;
  fieldErrors?: Record<string, string>;
  onSubmit: (formData: FormData) => void;
};

export function StudentFormModal({
  open,
  onClose,
  initial,
  submitting,
  fieldErrors,
  onSubmit,
}: StudentFormModalProps) {
  const isEdit = !!initial;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const defaults: Partial<FormValues> = useMemo(
    () => ({
      name: initial?.name ?? "",
      email: initial?.email ?? "",
      mobile: initial?.mobile ?? "",
      course: (initial?.course as FormValues["course"]) ?? undefined,
      year: (initial?.year as FormValues["year"]) ?? undefined,
      dob: initial?.dob ? new Date(initial.dob) : undefined,
      gender: (initial?.gender as FormValues["gender"]) ?? undefined,
      address: initial?.address ?? "",
    }),
    [initial],
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) {
      form.reset(defaults);
      setPhotoFile(null);
      setPhotoError(null);
      setPreviewUrl(initial?.photo_url ? photoUrl(initial.photo_url) : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  useEffect(() => {
    if (!fieldErrors) return;
    for (const [field, message] of Object.entries(fieldErrors)) {
      if (field in defaults) {
        form.setError(field as keyof FormValues, { message });
      }
      if (field === "photo") setPhotoError(message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldErrors]);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setPhotoError(null);
    if (!f) {
      setPhotoFile(null);
      setPreviewUrl(initial?.photo_url ? photoUrl(initial.photo_url) : null);
      return;
    }
    if (!ALLOWED.includes(f.type)) {
      setPhotoError("Only JPG, PNG or WEBP allowed.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setPhotoError("Photo must be under 2MB.");
      return;
    }
    setPhotoFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }

  function clearPhoto() {
    setPhotoFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function submit(values: FormValues) {
    if (photoError) return;
    const fd = new FormData();
    fd.append("name", values.name);
    fd.append("email", values.email);
    fd.append("mobile", values.mobile);
    fd.append("course", values.course);
    fd.append("year", String(values.year));
    fd.append("dob", values.dob.toISOString().slice(0, 10));
    fd.append("gender", values.gender);
    fd.append("address", values.address);
    if (photoFile) fd.append("photo", photoFile);
    onSubmit(fd);
  }

  const errors = form.formState.errors;
  const dob = form.watch("dob");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {isEdit ? "Edit student" : "Add new student"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the details below. The admission number stays the same."
              : "Fill in the student's details. Admission number is generated automatically."}
          </DialogDescription>
          {isEdit && initial?.admission_no && (
            <Badge variant="secondary" className="mt-1 w-fit font-mono">
              Admission no: {initial.admission_no}
            </Badge>
          )}
        </DialogHeader>

        <form onSubmit={form.handleSubmit(submit)} className="space-y-5">
          {/* Photo */}
          <div className="flex items-center gap-4">
            <div className="relative">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-20 w-20 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                  <Upload className="h-6 w-6" />
                </div>
              )}
              {previewUrl && (
                <button
                  type="button"
                  onClick={clearPhoto}
                  className="absolute -right-1 -top-1 rounded-full bg-destructive p-1 text-destructive-foreground"
                  aria-label="Remove photo"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhoto}
                className="block text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                JPG, PNG or WEBP · max 2MB
              </p>
              {photoError && (
                <p className="mt-1 text-xs text-destructive">{photoError}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" error={errors.name?.message}>
              <Input {...form.register("name")} placeholder="Jane Doe" />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <Input type="email" {...form.register("email")} placeholder="jane@example.com" />
            </Field>
            <Field label="Mobile" error={errors.mobile?.message}>
              <Input
                inputMode="numeric"
                maxLength={10}
                {...form.register("mobile")}
                placeholder="10-digit number"
              />
            </Field>
            <Field label="Gender" error={errors.gender?.message}>
              <Select
                value={form.watch("gender") ?? ""}
                onValueChange={(v) => form.setValue("gender", v as FormValues["gender"], { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  {GENDERS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Course" error={errors.course?.message}>
              <Select
                value={form.watch("course") ?? ""}
                onValueChange={(v) => form.setValue("course", v as FormValues["course"], { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {COURSES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Year" error={errors.year?.message}>
              <Select
                value={form.watch("year") ? String(form.watch("year")) : ""}
                onValueChange={(v) => form.setValue("year", Number(v) as FormValues["year"], { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      Year {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Date of birth" error={errors.dob?.message as string | undefined}>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dob && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dob ? format(dob, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dob}
                    onSelect={(d) => d && form.setValue("dob", d, { shouldValidate: true })}
                    captionLayout="dropdown"
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </Field>
          </div>

          <Field label="Address" error={errors.address?.message}>
            <Textarea rows={3} {...form.register("address")} placeholder="Street, city, state…" />
          </Field>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Add student"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
