<div align="center">

<img src="docs/portfolio-banner.svg" alt="Atandrit Chatterjee’s portfolio in cream and terracotta" width="100%" />

<br />

[![Visit portfolio](https://img.shields.io/badge/VISIT_PORTFOLIO-Live_site-A84E32?style=for-the-badge)](https://atandrit-chatterjee.lovable.app/)
[![Open editor](https://img.shields.io/badge/OPEN_EDITOR-Owner_sign_in-302820?style=for-the-badge)](https://atandrit-chatterjee.lovable.app/edit)

<br />

`TYPESCRIPT` &nbsp; · &nbsp; `TANSTACK START` &nbsp; · &nbsp; `SUPABASE` &nbsp; · &nbsp; `TAILWIND CSS`

</div>

<br />

> **The idea** &nbsp; A portfolio for Atandrit Chatterjee that brings engineering experience and product thinking together. The owner can update the site, preview drafts, and publish changes through a private editor.

## ◈ Explore

<div align="center">

| &nbsp;01&nbsp; **The site** | &nbsp;02&nbsp; **Content flow** | &nbsp;03&nbsp; **Local setup** | &nbsp;04&nbsp; **Owner editor** |
|:---:|:---:|:---:|:---:|
| [Visitor experience](#visitor-experience) | [How publishing works](#content-and-publishing) | [Get started](#run-locally) | [Edit content](#owner-editor) |

</div>

## Visitor experience

- **Editorial homepage** with a portrait, introduction, availability, and résumé link.
- **Selected work** grouped into case studies, teardowns, and builds or MVPs. Each project has its own page with an overview, details, and optional deck or prototype links.
- **Experience and about sections** for work history, skills, and product philosophy.
- **Contact form** that stores messages and attempts an owner notification.
- **Light and dark themes** with responsive layouts, pointer and scroll effects, and reduced motion support.

## Content and publishing

The public site reads the published content from Supabase. The editor keeps a separate draft, previews it in the site layout, and publishes it when the owner is ready.

```mermaid
flowchart LR
  Owner[Owner signs in] --> Editor[Editor]
  Editor --> Draft[(Draft content)]
  Draft --> Preview[Site preview]
  Editor -->|Publish| Published[(Published content)]
  Published --> Site[Homepage and project pages]
  Editor --> Files[Private file storage]
  Files -->|Public file route| Site
  Visitor[Visitor] --> Form[Contact form]
  Form --> Messages[(Contact messages)]
  Messages --> Notify[Owner notification]
```

Content is parsed through a shared schema and links are checked before rendering. Database row-level security controls who can write content. Uploaded files are served through the site’s public file route.

## Run locally

Install [Bun](https://bun.sh/) and clone the repository.

```sh
git clone https://github.com/atandritC/Personal-Portfolio.git
cd Personal-Portfolio
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by Vite. The app uses Supabase for authentication, content, and file storage. Configure the project’s environment values in your local environment before using those features. Keep server credentials private.

### Useful commands

| Command | Purpose |
|---|---|
| `bun run dev` | Start the development server |
| `bun run build` | Build the application |
| `bun run preview` | Preview the build |
| `bun run lint` | Run ESLint |
| `bun run test` | Run the Vitest suite |

## Owner editor

Visit `/edit` and sign in. The first account to claim ownership becomes the site owner. The database checks ownership on writes.

The editor supports personal details, project entries, experience, about text, skills, contact details, and section visibility. Drafts save as you edit. Use preview to review changes before publishing. The editor also includes a view of contact messages.

## Built with

**Application** &nbsp; TypeScript · React · TanStack Start · TanStack Router · Vite  
**Design** &nbsp; Tailwind CSS · Instrument Serif · Inter Tight · JetBrains Mono  
**Data and services** &nbsp; Supabase · Lovable Cloud · Drizzle configuration  
**Development** &nbsp; Bun · Vitest · ESLint

## Repository map

```text
src/routes/                 Homepage, project pages, editor, and file route
src/components/portfolio/   Public portfolio views and effects
src/components/editor/      Owner editor and messages
src/lib/                    Content schema and server functions
src/integrations/           Service clients and authentication
supabase/                   Supabase configuration
drizzle/                    Schema and migration files
src/test/                   Application tests
```

---

<div align="center">

**Atandrit Chatterjee** · [GitHub](https://github.com/atandritC) · [LinkedIn](https://linkedin.com/in/atandrit-chatterjee)

</div>
