Live Poised – Developer Guide

## Overview

- Next.js 14 App Router project for mentor/mentee collaboration (chat, forums, dashboards, profile management).
- TypeScript, TailwindCSS, Zustand for client state, NextAuth for auth, Axios for API calls.
- App Router uses nested route groups: `(auth)` for public auth pages, `(main)` for authenticated layouts, and role-specific subsections for mentors/mentees/admins.

## Tech Stack

- Framework: Next.js (App Router, `app/`), TypeScript
- Styling: TailwindCSS with global theming in `app/globals.css`
- State: Zustand (`store/`), React Query-lite patterns inside hooks/components
- Auth: NextAuth (`app/api/auth/[...nextauth]/route.ts`)
- HTTP: Axios instances/services in `axios/`
- UI primitives: components under `components/common` and `components/ui`

## Project Structure (high level)

```
app/
	layout.tsx, globals.css, Provider.tsx
	(auth)/signin/page.tsx          # sign-in flow
	(main)/layout.tsx               # shared shell for authenticated area
	(main)/main/layout.tsx          # nested layout for core app sections
	(main)/main/mentee/...          # mentee-facing pages
	(main)/main/mentor/...          # mentor-facing pages
	(main)/main/admin/...           # admin entry
	api/auth/[...nextauth]/route.ts # NextAuth config
	api/auth/login|logout/route.ts  # auth helpers
axios/                            # API instances and domain services
components/                       # shared UI + providers + layout pieces
feature/                          # feature-oriented React components/pages
hooks/                            # shared hooks (chat socket, user queries, goals)
lib/                              # constants, utilities, types
store/                            # Zustand stores
types/                            # shared TypeScript types
public/                           # static assets & manifest
```

### Key Routes (App Router)

- Public: `/` (landing), `/auth/login`, `/signin`
- Auth API: `/api/auth/[...nextauth]`, `/api/auth/login`, `/api/auth/logout`
- Main shell: `/main` (via `(main)/layout.tsx`)
- Mentee: `/main/mentee/dashboard`, `/main/mentee/forums`, `/main/mentee/chats`
- Mentor: `/main/mentor/dashboard`, `/main/mentor/forums`, `/main/mentor/chats`, `/main/mentor/profile`
- Admin: `/main/admin`

### Auth Middleware (`proxy.ts`)
- Runs for `/`, `/admin/*`, `/mentor/*`, `/mentee/*` (see `config.matcher`).
- Skips auth routes under `/api/auth`.
- Redirects authenticated users hitting `/` or `/login` to their role dashboard based on `token.user_type` → `/{role}/dashboard`.
- Redirects unauthenticated users hitting protected paths to `/signin`.

### Feature Modules

- Chat (`feature/chat/`): chat page, ChatWindow, ChatList, socket hook (`hooks/useChatSocket.ts`), types in `types/chats.ts`.
- Forum (`feature/forum/`): forum page, post cards, create post, post detail components.
- Dashboard (`feature/dashboard/`): mentor/mentee dashboards, goal tracker, news feeds, search/start cards.
- Profile (`feature/profile/`): profile page, editable dialogs, achievement cards, editable lists.
- Common components: `components/common/` (avatars, dialogs, skeleton loaders, empty states, buttons).
- Layout components: `components/layout/Sidebar.tsx` for the main shell navigation.
- Providers: `components/providers/SessionProvider.tsx`, `components/providers/ThemeProvider.tsx`.
- State: `store/useUserStore.ts`, `store/useSidebarStore.ts`.

### Data & Services

- Axios instance: `axios/api-instance.ts`
- Domain services: `axios/api-services.ts`, `axios/forum-service.ts`, `axios/chat-service.ts`
- Types: `types/` (user, post, forum, chats, goals, sidebar, etc.)
- Utilities/constants: `lib/` (strings, images, helpers)

### Styling

- Global styles and theme tokens: `app/globals.css`
- Tailwind config: `tailwind.config.ts`
- Sonner/toast UI config: `components/ui/sonner.tsx`

## Developing

- Install deps: `npm install`
- Run dev server: `npm run dev` (http://localhost:3000)
- Lint: `npm run lint`

## Conventions

- Keep feature code under `feature/<domain>`; pages in `app/` are thin wrappers wiring data + layouts.
- Prefer shared primitives from `components/common` and `components/ui` before creating new ones.
- Co-locate types in `types/` and reuse across services/components.
- Use Zustand stores for cross-page state; avoid prop drilling for user/session data.

## Onboarding Checklist

- Create a `.env.local` with required auth/API environment values (see NextAuth + Axios base URLs).
- Run `npm run dev` and sign in via `/auth/login` or `/signin`.
- Explore role routes: mentee vs mentor dashboards, forums, chats, profile.
