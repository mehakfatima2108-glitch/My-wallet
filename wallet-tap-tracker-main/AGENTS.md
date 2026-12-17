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

- Money maths (balance, month totals, amount parsing, currency formatting) lives as pure functions in `src/lib/wallet.ts`, and calculator maths in `src/lib/calculator.ts`; both are tested in `src/test/`. Why: the numbers must be checkable without the UI.
- The currency symbol is the single `CURRENCY_SYMBOL` constant in `src/lib/wallet.ts`. Why: one place to change it.
- The balance is always computed from the signed-in user's `transactions` rows, never stored. Why: one source of truth.
- Reads and writes of `profiles` and `transactions` go through `src/lib/wallet-data.ts` (browser client, protected by row-level security). Why: one place for query keys and row mapping.
- Signed-in screens live under `src/routes/_authenticated/`; its layout loads the profile and entries, so child screens read them with `useSuspenseQuery`. Sign-in is `/auth`, sign-up `/signup`.
- The glass look comes from the `glass` and `bg-primary-gradient` utilities in `src/styles.css` and the shared pieces in `src/components/wallet/ui.tsx`. Why: every screen must match the user's mockups.
- Dates are `YYYY-MM-DD` strings in the visitor's local time. Why: avoids server/browser day mismatches.
