# UNSTUCK

> **Every question has a way forward.**

A collaborative academic doubt-solving platform for college students and teachers.

---

## Getting Started

Clone the repository:

```bash
git clone https://github.com/sargunpkaur/Design-Project.git
cd Design-Project
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Language | JavaScript (ES Modules) |
| Styling | Tailwind CSS v4 |
| Routing | React Router DOM v7 |
| Icons | Lucide React |
| Backend (future) | Supabase |

---

## Routes Implemented

| Route | Description | Access Control |
|---|---|---|
| `/` | Design System Preview & Overview | Public |
| `/login` | Login with Role Selection & CAPTCHA | Public |
| `/signup` | Signup with Password Strength Meter & Terms | Public |
| `/student` | Student Dashboard | Protected: Student |
| `/student/profile` | Student Profile | Protected: Student |
| `/student/questions` | Question Queue & Doubt-Solving | Protected: Student |
| `/teacher` | Teacher Dashboard | Protected: Teacher |
| `/teacher/questions` | Teacher Question Inbox | Protected: Teacher |
| `/teacher/subjects` | Teacher Subject Management | Protected: Teacher |
| `/teacher/resources` | Academic Resources | Protected: Teacher |
| `/teacher/engagement` | Student Engagement | Protected: Teacher |
| `/teacher/settings` | Teacher Settings | Protected: Teacher |

---

## Three Visual Systems

UNSTUCK uses three deliberately distinct colour palettes — one per interface:

| Interface | Palette | Aesthetic |
|---|---|---|
| **Student** | Lime `#c6f135` · Cream `#faf4e1` · Black `#111111` | Neo-brutalist retro community |
| **Teacher** | Ivory `#faf9f6` · Charcoal `#2c2c2c` · Soft pastels | Professional, spacious, clean |
| **Profile** | White `#ffffff` · Windows Blue `#0055cc` | Retro desktop, resume-like |

---

## Development Stages

- [x] **Stage 1** — Project setup, design system and preview landing page
- [x] **Stage 2** — Authentication, role selection and protected routes
- [x] **Stage 3** — Student onboarding, dashboard and profile
- [x] **Stage 4** — Question queue, doubt-solving, answers and discussions
- [x] **Stage 5** — Teacher onboarding, dashboard and question management
- [x] **Stage 6** — Student and teacher profile management
- [ ] **Stage 7** — Supabase integration (authentication and database)
- [x] **Stage 8** — Academic resources module
- [ ] **Stage 9** — Further accessibility, performance and UI refinements

---

## Current Implementation

- Role-based student and teacher authentication.
- Student onboarding and profile management.
- Subject-wise academic question channels.
- Question posting, searching, filtering and sorting.
- Answers, discussions, upvotes and saved questions.
- Teacher onboarding with course and section assignments.
- Faculty responses and verified answers.
- Academic resource sharing.
- Teacher engagement and dashboard views.

**Note:** The current prototype uses browser storage (`localStorage` and `sessionStorage`) for data persistence. Supabase integration is planned for a future stage.

---

*Never Stay Stuck.*