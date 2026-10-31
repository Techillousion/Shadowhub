# Shadowhub

A dark-themed arcade hub where players sign in, play quick browser games, and keep
persistent progress across sessions and devices.

## Who it's for
Anyone who wants a personal game launcher — a casual player signs in with a one-time
email code and their save, tokens, and stats follow them.

## What it does
- **Library** — browse games with search (name/category/topic), category filter, and
  sort (A–Z, most played). Games boot instantly inside the hub.
- **Catalog** — self-contained single-file games you can play inline or download.
- **Save system** — every finished run is saved automatically to the signed-in
  account via backend endpoints (no manual saving, no refreshing).
- **Economy** — runs earn tokens; daily quests award more; the Store sells cosmetics
  and exclusive games.
- **AI Council** — Shadowhub's own built-in, context-aware assistants (Warden, Scout,
  Coach, Weaver) that answer using the player's real stats. Runs locally, no external
  AI dependency.
- **Tools** — a built-in toolkit: calculator, stopwatch, notepad, unit converter,
  randomizer, and color picker.
- **Browser** — an honest in-app web viewer (standard iframe; some sites block embedding).
- **Ambient music** — a generative Web Audio pad the player can toggle on/off.

## Data
Backed by the shared Zite Database: Users (profile, tokens, inventory, unlocks),
GameProgress, RunLog, and Agent Messages. The frontend never touches the DB directly —
all reads/writes go through endpoints in `src/api/`.
