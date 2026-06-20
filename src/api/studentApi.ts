import axios, { AxiosError } from "axios";

const API_URL = (import.meta as any).env?.VITE_API_URL || "http://localhost:5000";

const api = axios.create({ baseURL: API_URL });

export type Student = {
  id: string | number;
  admission_no: string;
  name: string;
  email: string;
  mobile: string;
  course: string;
  year: number;
  dob?: string;
  gender: string;
  address?: string;
  photo_url?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type Pagination = { total: number; page: number; limit: number; totalPages: number };
export type Stats = {
  total: number;
  byCourse: { course: string; count: number }[];
  byYear: { year: number; count: number }[];
};

export type ListResponse = { success: true; data: Student[]; pagination: Pagination };
export type SingleResponse = { success: true; data: Student };
export type StatsResponse = { success: true; data: Stats };

export type ListParams = {
  search?: string;
  course?: string;
  year?: string | number;
  page?: number;
  limit?: number;
};

export const getStudents = (params: ListParams = {}) =>
  api.get<ListResponse>("/students", { params }).then((r) => r.data);

export const getStudentById = (id: string | number) =>
  api.get<SingleResponse>(`/students/${id}`).then((r) => r.data);

export const createStudent = (formData: FormData) =>
  api
    .post<SingleResponse>("/students", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const updateStudent = (id: string | number, formData: FormData) =>
  api
    .put<SingleResponse>(`/students/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const deleteStudent = (id: string | number) =>
  api.delete<{ success: true }>(`/students/${id}`).then((r) => r.data);

export const getStats = () => api.get<StatsResponse>("/students/stats").then((r) => r.data);

export const photoUrl = (path?: string | null) => (path ? `${API_URL}${path}` : null);

export const COURSES = [
  "B.E. Computer Science",
  "B.E. Information Technology",
  "B.E. Electronics",
  "B.E. Mechanical",
  "B.E. Civil",
  "B.Sc. Computer Science",
  "BCA",
  "MCA",
  "M.E. Computer Science",
  "MBA",
] as const;

export const YEARS = [1, 2, 3, 4, 5, 6] as const;
export const GENDERS = ["Male", "Female", "Other"] as const;

type ApiErrorBody = {
  success?: false;
  message?: string;
  errors?: { field: string; message: string }[];
};

export function extractErrorMessage(err: unknown): string {
  const e = err as AxiosError<ApiErrorBody>;
  const data = e?.response?.data;
  if (data?.errors?.length) return data.errors.map((x) => x.message).join(", ");
  if (data?.message) return data.message;
  return (e as Error)?.message || "Something went wrong";
}

export function extractFieldErrors(err: unknown): Record<string, string> {
  const e = err as AxiosError<ApiErrorBody>;
  const errs = e?.response?.data?.errors;
  if (!Array.isArray(errs)) return {};
  return Object.fromEntries(errs.map((x) => [x.field, x.message]));
}

export { API_URL };
