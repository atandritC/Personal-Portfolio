<div align="center">

<img src="docs/portfolio-banner.svg" alt="Personal portfolio banner" width="100%" />

</div>

# Personal Portfolio

A configurable portfolio application with project pages, a résumé viewer, an owner editor, and a contact form. Site content starts empty so the owner can add their own information through the editor.

## Features

- Responsive homepage with optional work, experience, about, skills, philosophy, and contact sections
- Project pages with optional covers, decks, and prototype links
- Light and dark themes with reduced motion support
- Owner sign-in, draft autosave, preview, and publishing
- Contact form with server-side message storage and owner notification

## Content flow

```mermaid
flowchart LR
  Owner[Owner signs in] --> Editor[Editor]
  Editor --> Draft[Draft content]
  Draft --> Preview[Preview]
  Editor --> Published[Published content]
  Published --> Site[Public pages]
  Visitor[Visitor] --> Form[Contact form]
  Form --> Messages[Stored messages]
  Messages --> Notify[Owner notification]
```

## Local development

Install Bun and configure a Supabase project for authentication, content, and private file storage. Set the environment variables required by the integration in your local environment. Keep service role keys and other secrets outside version control.

```sh
git clone https://github.com/atandritC/Personal-Portfolio.git
cd Personal-Portfolio
bun install --frozen-lockfile
bun run dev
```

Open the address printed by Vite. Visit `/edit` to sign in and manage content. The first authenticated account to claim ownership becomes the owner. Database policies enforce write access.

## Commands

| Command | Purpose |
|---|---|
| `bun run dev` | Start development |
| `bun run build` | Build the app |
| `bun run preview` | Preview the build |
| `bun run lint` | Run ESLint |
| `bun run test` | Run Vitest |

## Project layout

```text
src/routes/                 Public pages, editor, and file route
src/components/portfolio/   Portfolio views
src/components/editor/      Owner editor
src/lib/                    Content and server functions
src/integrations/           Service clients
supabase/                   Supabase configuration
drizzle/                    Database schema and migrations
src/test/                   Tests
```

## Stack

TypeScript, React, TanStack Start, Vite, Tailwind CSS, Supabase, Bun, and Vitest.
