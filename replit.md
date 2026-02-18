# eLIGA - eFootball Tournament Management Platform

## Overview

eLIGA is a full-stack web application for organizing and managing eFootball (soccer video game) tournaments and championships. Users can register as players, organizers, or admins. Organizers create championships with invite codes, players join via those codes, and the system tracks matches, scores, and standings. The UI is in French.

The app follows a monorepo structure with three main directories:
- `client/` — React SPA (Vite + TypeScript)
- `server/` — Express API server (TypeScript)
- `shared/` — Shared schemas, types, and API route contracts used by both client and server

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (`client/`)
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight client-side router)
- **State/Data Fetching:** TanStack React Query for server state management
- **Forms:** React Hook Form with Zod resolvers for validation
- **UI Components:** shadcn/ui (new-york style) built on Radix UI primitives
- **Styling:** Tailwind CSS with CSS custom properties for theming (dark space/neon theme)
- **Animations:** Framer Motion for page transitions and UI animations
- **Fonts:** Oxanium (display) and Outfit (body) via Google Fonts
- **Build Tool:** Vite with React plugin

Key pages: Landing (auth), Dashboard, CreateChampionship, ChampionshipDetails, Join

### Backend (`server/`)
- **Framework:** Express 5 on Node.js
- **Language:** TypeScript, run with `tsx` in development
- **Authentication:** Passport.js with Local Strategy (username/password)
- **Session Management:** express-session with MemoryStore (in-memory sessions)
- **Password Hashing:** Node.js `crypto.scrypt` with random salts
- **API Design:** RESTful JSON API under `/api/*` prefix. Route contracts defined in `shared/routes.ts` using Zod schemas
- **Build:** esbuild bundles server code to `dist/index.cjs` for production

### Shared Layer (`shared/`)
- **Schema:** `shared/schema.ts` — Drizzle ORM table definitions and Zod insert schemas
- **Routes:** `shared/routes.ts` — API contract object defining paths, methods, input schemas, and response schemas. This is consumed by both server routes and client hooks for type safety.

### Database
- **ORM:** Drizzle ORM with PostgreSQL dialect
- **Driver:** `pg` (node-postgres) Pool
- **Schema Push:** `drizzle-kit push` (no migration files needed for dev)
- **Connection:** Requires `DATABASE_URL` environment variable pointing to a PostgreSQL instance
- **Tables:**
  - `users` — id, username, password (hashed), role (joueur/organisateur/admin), platform, team, efootballCode
  - `championships` — id, name, description, type (championnat/poules), status, maxPlayers, organizerId, inviteCode (8-char unique), isPublic
  - `championship_players` — join table linking users to championships
  - `matches` — id, championshipId, round, homePlayerId, awayPlayerId, scoreHome, scoreAway, status
  - `invitations` — id, championshipId, token, expiresAt

### Storage Pattern
- `IStorage` interface in `server/storage.ts` defines all data access methods
- `DatabaseStorage` class implements `IStorage` using Drizzle queries
- This abstraction allows swapping storage implementations if needed

### Development vs Production
- **Dev:** Vite dev server with HMR proxied through Express (`server/vite.ts`)
- **Production:** Vite builds static assets to `dist/public/`, esbuild bundles server to `dist/index.cjs`, Express serves static files from `dist/public/`
- **Start commands:** `npm run dev` (development), `npm run build && npm run start` (production)

### Key Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (required)
- `SESSION_SECRET` — Secret for express-session signing (defaults to a hardcoded value in dev)
- `NODE_ENV` — `development` or `production`

## External Dependencies

- **PostgreSQL** — Primary database. Must be provisioned and connected via `DATABASE_URL`
- **Google Fonts** — Oxanium and Outfit font families loaded via CDN
- **Radix UI** — Headless UI primitives (dialog, tabs, select, dropdown, etc.) via shadcn/ui
- **Recharts** — Chart library (available via shadcn chart component)
- **No external auth providers** — Authentication is fully self-contained (local username/password)
- **No external payment or email services currently active** — though `stripe`, `nodemailer`, and `openai` appear in the build allowlist, suggesting planned integrations