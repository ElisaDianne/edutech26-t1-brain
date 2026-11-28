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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Ecos architecture
- Keep Ecos frontend-only: all intelligence and student persistence belong to the single n8n webhook; do not add Cloud, authentication, databases or server APIs because the school manages them externally.
- Ignore subject URL parameters; resolve student subjects through the school identity response in ecosApi so one entry URL supports every subject.
- Keep code-based school access until the externally managed school account flow is supplied; never use the demo identity outside demo mode or fabricate authentication.
- Keep attachments as local filename-only previews, never upload or serialize file bytes; the current school webhook does not process files.
- Keep demo student data in memory and reset it on exit; shared school devices must not retain student state.
- Keep inactivity deadlines independent of warning visibility and only count activity inside the chat; the warning must not restart the configured inactivity deadline.
- Validate visual hint data before mounting graph components and fall back to its description; JSX creation does not catch child rendering errors.
- Use the shared Dialog primitives for overlays and the Ecos Button variants for student controls; this keeps focus management and responsive text consistent.
