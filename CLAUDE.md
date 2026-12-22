# CLAUDE.md

## UI verification
Before reporting any UI change as done, open it in Playwright (not the Chrome extension or OS screenshot tools) and check desktop and mobile widths, light and dark themes, hover states, and dialogs (visible text, visible close button, sensible width). If something could not be checked, say exactly what.

## Code style
- Do not add code comments unless explicitly asked. Before committing, scan the diff and remove any comments you introduced.
- Do not let files grow into 1000+ line modules. Split by domain and reuse existing helpers instead of duplicating code.
- Avoid useEffect/ref for syncing derived state when an event handler such as onChange is enough.

## Finishing work
At the end of every task, run type checks, lint and tests, then report the git state: branch, uncommitted files, unpushed commits, and whether the change is deployed. Never leave finished work uncommitted without saying so. Confirm the repo's target branch (develop, main or master) before pushing. Stop any background servers you started.

## Production data safety
Before any write to a live database, show the exact query and the affected row count, save the affected rows for rollback, and wait for confirmation. Seed scripts must only insert new rows and must never overwrite existing content. When I have to run a command myself, create any referenced files first and give the command on one line.
