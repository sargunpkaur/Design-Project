# UNSTUCK

> **Every question has a way forward.**

A collaborative academic doubt-solving platform for college students and teachers.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + Vite 8 |
| Language | JavaScript (ES Modules) |
| Styling | Tailwind CSS v4 |
| Routing | React Router DOM v7 |
| Icons | Lucide React |
| Backend (future) | Supabase |

---

## Routes Implemented

| Route | Description | Access Control |
|-------|-------------|----------------|
| `/` | Stage 1 Design System Preview & Overview | Public |
| `/login` | Dedicated Login Page with Role & CAPTCHA | Public (redirects if already authenticated) |
| `/signup` | Dedicated Signup Page with Strength Meter & Terms | Public (redirects if already authenticated) |
| `/student` | Temporary Student Portal Placeholder (Stage 2) | Protected: Student role only |
| `/teacher` | Temporary Teacher Portal Placeholder (Stage 2) | Protected: Teacher role only |
| `*` | Custom 404 Not Found Page | Public |

---

## Three Visual Systems

UNSTUCK uses three deliberately distinct colour palettes — one per interface:

| Interface | Palette | Aesthetic |
|-----------|---------|-----------|
| **Student** | Lime `#c6f135` · Cream `#faf4e1` · Black `#111111` | Neo-brutalist retro community |
| **Teacher** | Ivory `#faf9f6` · Charcoal `#2c2c2c` · Soft pastels | Professional, spacious, clean |
| **Profile** | White `#ffffff` · Windows Blue `#0055cc` | Retro desktop, resume-like |

---

## Development Stages

- [x] **Stage 1** — Project setup, design system, preview landing page
- [x] **Stage 2** — Authentication & role selection (Login, Signup, CAPTCHA, protected routes)
- [ ] **Stage 3** — Student Dashboard (question feed, subject channels)
- [ ] **Stage 4** — Ask / Answer question flow
- [ ] **Stage 5** — Teacher Dashboard (doubt management, analytics)
- [ ] **Stage 6** — Profile & onboarding pages
- [ ] **Stage 7** — Supabase integration (auth + database)
- [ ] **Stage 8** — Resources module
- [ ] **Stage 9** — Polish, accessibility, performance

---

*Never Stay Stuck.*
