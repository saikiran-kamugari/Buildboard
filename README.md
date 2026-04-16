# 🚀 TaskFlow

**A modern, full-stack project management application built with Next.js 14.**

TaskFlow is a Kanban-style project management tool featuring drag-and-drop task boards, real-time optimistic updates, team collaboration, and a polished production-ready UI.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38BDF8?logo=tailwindcss)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)
![Tests](https://img.shields.io/badge/Tests-Jest-C21325?logo=jest)

---

## ✨ Features

- **Kanban Boards** — Drag-and-drop tasks between customizable columns
- **Project Management** — Create, organize, and track multiple projects
- **Task System** — Priorities (Urgent/High/Medium/Low), labels, subtasks, due dates
- **Authentication** — Secure credential-based auth with NextAuth.js + JWT
- **Optimistic Updates** — Instant UI feedback with background sync
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Search & Filter** — Find tasks instantly across your boards
- **Team Collaboration** — Multi-member projects with role-based access

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐ │
│  │  Landing  │  │   Auth   │  │ Projects │  │   Kanban    │ │
│  │   Page    │  │  Pages   │  │  List    │  │   Board     │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────────┘ │
│        │              │            │              │          │
│  ┌─────┴──────────────┴────────────┴──────────────┴───────┐ │
│  │              Zustand Store + API Client                 │ │
│  └────────────────────────┬───────────────────────────────┘ │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTPS / JSON
┌───────────────────────────┼─────────────────────────────────┐
│                    NEXT.JS SERVER                            │
│  ┌────────────────────────┴───────────────────────────────┐ │
│  │                   API Routes (App Router)               │ │
│  │  /api/auth/*  /api/projects/*  /api/tasks/*  /api/users │ │
│  └────────────────────────┬───────────────────────────────┘ │
│  ┌────────────────────────┴───────────────────────────────┐ │
│  │           Middleware Layer                              │ │
│  │   NextAuth.js │ Zod Validation │ Error Handling        │ │
│  └────────────────────────┬───────────────────────────────┘ │
│  ┌────────────────────────┴───────────────────────────────┐ │
│  │              Prisma ORM (Query Builder)                 │ │
│  └────────────────────────┬───────────────────────────────┘ │
└───────────────────────────┼─────────────────────────────────┘
                            │ TCP/SSL
                 ┌──────────┴──────────┐
                 │    PostgreSQL 16     │
                 │   (Neon / Supabase)  │
                 └─────────────────────┘
```

### Data Model

```
┌──────────┐     ┌───────────────┐     ┌──────────┐
│   User   │────<│ ProjectMember │>────│  Project  │
│──────────│     │───────────────│     │──────────│
│ id       │     │ role          │     │ name     │
│ name     │     │ joinedAt      │     │ color    │
│ email    │     └───────────────┘     │ icon     │
│ password │                           │ ownerId  │
└──────────┘                           └─────┬────┘
     │                                       │
     │  ┌────────────────────────────────────┘
     │  │
     ▼  ▼
┌──────────┐     ┌──────────┐     ┌──────────┐
│  Column  │────<│   Task   │────<│  Comment  │
│──────────│     │──────────│     │──────────│
│ name     │     │ title    │     │ content  │
│ order    │     │ priority │     │ authorId │
│ color    │     │ order    │     └──────────┘
└──────────┘     │ dueDate  │
                 │ assignee │────> ┌──────────┐
                 └─────┬────┘     │  Subtask  │
                       │          │──────────│
                       │          │ title    │
                  ┌────┴───┐      │completed │
                  │TaskLabel│     └──────────┘
                  │────────│
                  │taskId  │────> ┌──────────┐
                  │labelId │     │  Label   │
                  └────────┘     │──────────│
                                 │ name     │
                                 │ color    │
                                 └──────────┘
```

### Directory Structure

```
taskflow/
├── prisma/
│   ├── schema.prisma          # Data model & relations
│   └── seed.ts                # Development seed data
├── src/
│   ├── app/
│   │   ├── (auth)/            # Auth pages (login, register)
│   │   ├── (dashboard)/       # Protected pages (projects, board, settings)
│   │   ├── api/               # REST API routes
│   │   │   ├── auth/          # NextAuth endpoints
│   │   │   ├── projects/      # CRUD + member management
│   │   │   ├── tasks/         # CRUD + drag-and-drop reorder
│   │   │   └── users/         # Registration
│   │   ├── globals.css        # Tailwind + custom styles
│   │   ├── layout.tsx         # Root layout with providers
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── layout/            # Sidebar, AuthProvider
│   │   ├── projects/          # CreateProjectModal
│   │   ├── tasks/             # KanbanColumn, TaskCard, modals
│   │   └── ui/                # Button, Input, Modal, Avatar, Badge
│   ├── hooks/                 # Custom React hooks
│   ├── lib/
│   │   ├── api-client.ts      # Typed fetch wrapper
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── prisma.ts          # Prisma singleton
│   │   ├── store.ts           # Zustand state management
│   │   ├── utils.ts           # Helpers & constants
│   │   └── validations.ts     # Zod schemas
│   └── types/
│       └── index.ts           # TypeScript interfaces
├── __tests__/
│   ├── unit/                  # Utils, validations, store tests
│   └── integration/           # API route tests
├── .github/workflows/ci.yml   # CI/CD pipeline
├── docker-compose.yml         # Local dev with PostgreSQL
├── Dockerfile                 # Production container
└── package.json
```

---

## 🛠️ Tech Decisions

| Layer | Choice | Why |
|-------|--------|-----|
| **Framework** | Next.js 14 (App Router) | Server components, API routes, file-based routing, built-in optimizations |
| **Language** | TypeScript (strict) | Type safety across the full stack, better DX with autocompletion |
| **Database** | PostgreSQL + Prisma | Relational data fits project management; Prisma gives type-safe queries and easy migrations |
| **Auth** | NextAuth.js (JWT) | Industry standard, extensible (add OAuth later), session handling |
| **State** | Zustand | Minimal boilerplate, great TypeScript support, no context provider hell |
| **Validation** | Zod | Runtime validation matching TypeScript types, works on both client and server |
| **Styling** | Tailwind CSS | Rapid iteration, consistent spacing/color system, zero CSS files to manage |
| **Testing** | Jest + Testing Library | Industry standard, great DX, snapshot-free testing philosophy |
| **CI/CD** | GitHub Actions → Vercel | Zero-config deploys, preview deployments on PRs, edge network |

**Key architectural decisions:**
- **API Routes over Server Actions** — Explicit REST endpoints are easier to test, version, and consume from potential mobile clients.
- **Optimistic Updates** — The Kanban board uses optimistic state management for drag-and-drop, giving instant feedback while syncing in the background.
- **Prisma Singleton** — Avoids connection pool exhaustion in development with Next.js hot reload.
- **Zod Schemas** — Single source of truth for validation shared between client forms and API routes.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+
- **PostgreSQL** 14+ (or use Docker)
- **npm** 9+

### Option A: Local Development

```bash
# 1. Clone the repository
git clone https://github.com/your-username/taskflow.git
cd taskflow

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL connection string

# 4. Set up the database
npx prisma db push
npx prisma db seed

# 5. Start the dev server
npm run dev
```

### Option B: Docker (Recommended)

```bash
# Clone and start everything
git clone https://github.com/your-username/taskflow.git
cd taskflow
docker-compose up -d

# Seed the database
docker-compose exec app npx prisma db seed
```

The app will be running at **http://localhost:3000**

**Demo credentials:** `demo@taskflow.dev` / `demo1234`

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test coverage includes:
- **Unit tests** — Utility functions, Zod validation schemas, Zustand store logic
- **Integration tests** — API route handlers with mocked database, testing auth guards, validation, and error handling

---

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import the project on [vercel.com](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` — Your PostgreSQL connection string (Neon, Supabase, or Railway)
   - `NEXTAUTH_SECRET` — Generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` — Your production URL
4. Deploy!

### Deploy with Docker

```bash
docker build -t taskflow .
docker run -p 3000:3000 \
  -e DATABASE_URL="your-connection-string" \
  -e NEXTAUTH_SECRET="your-secret" \
  -e NEXTAUTH_URL="https://your-domain.com" \
  taskflow
```

### CI/CD Pipeline

The included GitHub Actions workflow automatically:
1. **Lints** code on every push/PR
2. **Runs tests** with coverage reporting
3. **Builds** the production bundle
4. **Deploys to Vercel** on merge to `main`

Set these GitHub Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/users` | Register a new user |
| `POST` | `/api/auth/[...nextauth]` | Login / session management |
| `GET` | `/api/projects` | List all user's projects |
| `POST` | `/api/projects` | Create a new project |
| `GET` | `/api/projects/:id` | Get project with all columns & tasks |
| `PUT` | `/api/projects/:id` | Update project details |
| `DELETE` | `/api/projects/:id` | Delete project (owner only) |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks` | Move task between columns |
| `GET` | `/api/tasks/:id` | Get task details with comments |
| `PUT` | `/api/tasks/:id` | Update task |
| `DELETE` | `/api/tasks/:id` | Delete task |

All endpoints except registration and auth require a valid session cookie.

---

## 🗺️ Roadmap

- [ ] Real-time updates with WebSockets
- [ ] OAuth providers (Google, GitHub)
- [ ] File attachments on tasks
- [ ] Activity timeline per project
- [ ] Email notifications
- [ ] Task templates
- [ ] Bulk task operations
- [ ] Dark mode

---

## 📄 License

MIT — use it however you like.
