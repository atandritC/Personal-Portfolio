<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All site copy lives in one content document (`src/lib/content.ts` schema) stored as `draft` and `published` rows in `site_content`; pages render from it and never hard-code copy. Why: the owner edits everything from `/edit`.
- Stored content is always read through `parseContent`, and every link through `safeHref`. Why: content is owner-typed and must not break pages or carry unsafe links.
- Owner access is the `admin` row in `user_roles`, claimed once via `claim_site_owner()`; writes are enforced by row-level security, not by the UI. Why: the editor route itself is public.
- Uploaded files sit in the private `portfolio` bucket and reach visitors only through `/api/public/files/$`. Why: the workspace blocks public buckets.
- Contact form messages are stored in `contact_messages` by the `sendContactMessage` server function, which then calls `notifyOwner`; the browser never writes that table. Why: visitors are anonymous and no email domain is set up.
- Motion lives in `src/components/portfolio/effects.tsx` and `[data-reveal]`; content stays visible without scripts and all of it is off under reduced motion.
