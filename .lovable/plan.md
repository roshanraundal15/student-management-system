# Student Management System — Frontend Only

A polished admin dashboard that talks to your existing Node/Express/Postgres backend at `http://localhost:5000`. No Lovable Cloud, no Supabase, no backend code — pure frontend client.

## Stack note

The project template is **TanStack Start + React 19 + Tailwind v4** (not plain Vite + React). I'll keep everything frontend-only and use the same patterns you asked for (axios, env var, FormData uploads). The env var will be `VITE_API_URL` read via `import.meta.env.VITE_API_URL` exactly as you specified.

## Pages & routes

- `src/routes/index.tsx` — single dashboard page (header, stats row, filters, table/cards, pagination, modals).
- Keep `__root.tsx` as-is; add `<Toaster />` from `sonner` and a sensible page `<title>` / meta.

## Components

- `components/StatsRow.tsx` — Total + per-course breakdown cards from `GET /students/stats`.
- `components/FiltersBar.tsx` — search input (debounced), course dropdown, year dropdown, reset button.
- `components/StudentsTable.tsx` — responsive table; collapses to stacked cards under `md`. Circular photo thumbnail, admission no. badge, edit/delete icons.
- `components/Pagination.tsx` — Prev/Next + "Page X of Y".
- `components/EmptyState.tsx` — illustration + message when list is empty.
- `components/StudentFormModal.tsx` — shared Add/Edit modal (shadcn `Dialog` + `Form` + `zod`). Photo upload with circular preview, 2MB limit, jpg/png/webp only. Admission number shown read-only after create (not in form).
- `components/DeleteConfirmDialog.tsx` — shadcn `AlertDialog` with the exact copy you specified.

## API layer

`src/api/studentApi.js` using axios:

```js
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const api = axios.create({ baseURL: API_URL });

export const getStudents = (params) => api.get("/students", { params });
export const getStudentById = (id) => api.get(`/students/${id}`);
export const createStudent = (formData) => api.post("/students", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const updateStudent = (id, formData) => api.put(`/students/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteStudent = (id) => api.delete(`/students/${id}`);
export const getStats = () => api.get("/students/stats");
export const photoUrl = (path) => path ? `${API_URL}${path}` : null;
```

Also create `.env.example` with `VITE_API_URL=http://localhost:5000`.

## Data flow

- TanStack Query (already in template) wraps each call. Query keys: `["students", {search, course, year, page}]`, `["stats"]`.
- Mutations invalidate both keys on success.
- Errors: parse `{ success:false, message, errors[] }`. Field-level `errors[]` map onto form fields; otherwise `toast.error(message)`. Successes use `toast.success(...)`.

## Validation (zod)

- name: required, min 2
- email: required, email
- mobile: exactly 10 digits
- course: enum of the 10 options you listed
- year: 1–6
- dob: required date
- gender: Male/Female/Other
- address: required, min 5
- photo: optional file, ≤2MB, image/jpeg|png|webp

Submit builds a `FormData` with all fields + `photo` key.

## Design direction

Calm SaaS admin palette — soft blue/teal primary, white surfaces, slate text, generous whitespace, rounded-xl cards, subtle shadows. Tailwind v4 tokens defined in `src/styles.css` (no hardcoded colors in components). Typography: Inter is generic — I'll use **Plus Jakarta Sans** for headings + **Inter** for body, loaded via `<link>` in `__root.tsx`. Fully responsive; table → card list on mobile.

## Backend placeholders

After build, I'll create empty files so the repo layout matches your backend project:
- `backend/server.js`
- `backend/.env.example`
- `database/schema.sql`

## Out of scope (confirming)

- No Lovable Cloud / Supabase enablement.
- No backend code, no edge functions, no DB migrations.
- Auth/login not included (your prompt didn't ask).

## One thing to confirm

CORS: your Express backend needs to allow the Lovable preview origin (and `http://localhost:5000` calls only work when you run the app locally — the hosted preview can't reach your laptop's localhost). I'll build against `VITE_API_URL` so you can point it at a tunneled URL (ngrok/cloudflared) when testing in the Lovable preview. Want me to mention this in a README note?
