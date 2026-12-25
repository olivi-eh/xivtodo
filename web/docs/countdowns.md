# Updating countdowns and maintenance

Countdowns and maintenance windows in XIV ToDo v2 live in [`web/shared/data/countdowns.json`](../shared/data/countdowns.json) using human-readable **ISO-8601 UTC timestamps**, and are hydrated into `SITE_NEWS` (Unix seconds) by [`web/shared/data/news.ts`](../shared/data/news.ts). Site news entries remain in `web/shared/data/news.ts`.

## Where countdowns appear in the app

- **Timers & updates popover** ([`web/app/components/AppUpdatesPopover.vue`](../app/components/AppUpdatesPopover.vue)): Displays live daily/weekly resets, Eorzea Time, active or upcoming world maintenance, and every entry in `SITE_NEWS.countdowns`.
- **Global maintenance banner** ([`web/app/components/AppGlobalBanners.vue`](../app/components/AppGlobalBanners.vue)): Shows site-wide alerts driven by `SITE_NEWS.maintenance`.
- **Home dashboard preview** ([`web/app/components/home/HomeDashboard.vue`](../app/components/home/HomeDashboard.vue)): Highlights the first non-ended entry from `SITE_NEWS.countdowns`.
- **Unread indicator** ([`web/app/composables/usePanels.ts`](../app/composables/usePanels.ts)): Displays an unread dot on the header bell icon whenever a signed-in user's `latestCountdownSeen` is lower than `SITE_NEWS.latestCountdownID`.

## Automated daily updates (PR workflow)

The [`Update countdowns`](../../.github/workflows/update-countdowns.yaml) GitHub Actions workflow runs daily at **13:00 UTC** (and can be triggered manually via `workflow_dispatch`):

1. Runs `npm run countdowns:update` ([`scripts/update-countdowns.ts`](../../scripts/update-countdowns.ts)), fetching recent NA Lodestone topics and maintenance notices from `lodestonenews.com` (falling back to official Lodestone listing pages if unavailable).
2. Automatically prunes countdowns whose `end` is more than 48 hours in the past, parses All Worlds Maintenance `[Date & Time]` windows, and extracts timed seasonal/Moogle/collaboration events.
3. Any Lodestone post that matches countdown keywords (e.g. Letter from the Producer LIVE, FanFest Keynote, patch announcements, or unusual event pages) but cannot be parsed deterministically is added to `pendingReview` in `countdowns.json` so the workflow still opens a PR for quick manual triage.
4. *(Optional)* If `GEMINI_API_KEY` is configured as a repository secret, a structured Gemini step runs on `pendingReview` items and promotes strictly Zod-validated entries with verified URLs. Without `GEMINI_API_KEY`, the workflow runs purely deterministically.
5. Validates the file with `CountdownsFileSchema`, `npm run lint`, `npm run typecheck`, and `npm run test`, then opens or updates a single rolling PR on branch `chore/update-countdowns`.

> [!NOTE]
> GitHub Actions only executes `schedule` triggers from the repository's default branch. While `v2` is a feature branch, trigger `Update countdowns` manually via `workflow_dispatch` (or run `npm run countdowns:check` locally); once `v2` becomes the default branch, the daily cron runs automatically.

### Reviewing an automated PR

- **Auto-parsed countdowns / maintenance:** Verify the ISO-8601 UTC dates and source URLs in the diff, check `maintenance.updated` (`false` for content patches until XIV ToDo data is updated, `true` for hotfixes), and merge.
- **`pendingReview` ("maybe") items:**
  - If it **is** a countdown: move it into `countdowns` with exact ISO UTC dates, remove it from `pendingReview`, bump `latestCountdownID` by `+1` if not already bumped, and merge.
  - If it **is not** a countdown (e.g. a promo/noise): move its URL into `ignoredUrls`, remove it from `pendingReview`, and merge so the bot never proposes it again.

`pendingReview` and `ignoredUrls` are ignored at runtime by `news.ts` and never appear in the app UI.

### Running locally

From the repository root:

```sh
npm run countdowns:check   # Dry-run against live Lodestone feeds (prints summary, writes nothing)
npm run countdowns:update  # Apply updates to web/shared/data/countdowns.json
```

## Data schema (`web/shared/data/countdowns.json`)

Validated by [`CountdownsFileSchema`](../shared/schemas/countdowns.ts).

### Maintenance window (`maintenance`)

```json
"maintenance": {
  "updated": true,
  "start": "2026-12-07T10:00:00Z",
  "end": "2026-12-08T10:00:00Z"
}
```

| Field | Type | Behavior |
|---|---|---|
| `start` | ISO-8601 UTC string | When All Worlds Maintenance starts. Within 48 hours before `start`, `AppGlobalBanners` shows an info banner ("upcoming Lodestone maintenance"). |
| `end` | ISO-8601 UTC string | When maintenance ends. While `start <= now < end`, both the global warning banner and the popover maintenance card are shown. Once `now >= end`, the popover hides the maintenance card. |
| `updated` | `boolean` | Controls the post-maintenance banner. Set to `false` for content-patch maintenance so users see *"Lodestone maintenance has ended, but XIV ToDo is not yet fully updated"* once servers return. Flip back to `true` after XIV ToDo's game data is updated for the patch. |

### Unread counter (`latestCountdownID`)

Increment `latestCountdownID` by `1` whenever `countdowns` changes (added/removed/rescheduled entries) so returning signed-in users see the unread indicator on the Timers tab. The updater script handles this automatically when `countdowns` changes, and does **not** bump it for `pendingReview`-only changes.

### Countdown items (`countdowns`)

```json
{
  "id": "starlight-celebration-2026",
  "title": "Starlight Celebration",
  "type": "event",
  "url": "https://na.finalfantasyxiv.com/lodestone/topics/detail/e49cb16993867b4bea7624e0ffe3a94a7fd3aca8",
  "start": "2026-12-17T08:00:00Z",
  "end": "2026-12-31T15:00:00Z"
}
```

| Field | Required | Description |
|---|---|---|
| `id` | Yes | Unique lowercase kebab-case slug used as the Vue list key (e.g. `"starlight-celebration-2026"`, `"patch-8-0-ea"`). |
| `title` | Yes | Concise display title (see naming conventions below). |
| `type` | Yes | One of `"event"`, `"keynote"`, or `"patch"`. |
| `start` | Recommended | ISO-8601 UTC string (`YYYY-MM-DDTHH:MM:SSZ`) when the item starts or releases. |
| `end` | Conditional | ISO-8601 UTC string when the item ends. Set for timed events and broadcasts; **omit** for patches so they stay "Currently available" once released. |
| `url` | Optional | Official `https://` Lodestone or FFXIV promo page URL for the "More details" link. |

### Countdown types

| `type` | Icon | When to use |
|---|---|---|
| `"event"` | Calendar (`i-fa-solid-calendar-days`) | Seasonal events (Starlight Celebration, Heavensturn, Moonfire Faire, etc.), Moogle Treasure Trove, Make It Rain, and limited-time collaboration events (e.g. Keybound Brawler, Yo-kai Watch, Fall Guys). |
| `"keynote"` | TV (`i-fa-solid-tv`) | Fan Festival keynotes and Letter from the Producer LIVE broadcasts. Always include both `start` and an estimated `end` (~2 hours). |
| `"patch"` | Sparkles (`i-fa-solid-sparkles`) | Current live patch, upcoming minor patches, and major expansion milestones (Early Access and Official Release). Omit `end`. |

### Lifecycle status rules (`getEventStatus`)

[`getEventStatus()`](../shared/utils/time.ts) determines how each countdown renders:

| Condition | Status | Badge color | UI copy |
|---|---|---|---|
| `end` is set and `now > end` | `ended` | Red (`error`) | *"This event has ended"* |
| `start` is set and `now < start` | `upcoming` | Blue (`info`) | *"Available \<relative start\>"* |
| `end` is set and `start <= now <= end` | `active` | Green (`success`) | *"Ending \<relative end\>"* |
| `end` is omitted and `now >= start` (or no `start`) | `ongoing` | Green (`success`) | *"Currently available"* |

## Ordering and naming conventions

Keep `countdowns` ordered consistently:

1. **Active and upcoming events / keynotes first**, sorted by soonest `end` (or soonest `start`). `HomeDashboard.vue` previews the first non-ended entry in the array.
2. **Current live patch** (no `end`, showing *"Currently available"*).
3. **Upcoming patches / expansion releases** in chronological order.

Naming patterns:

- **Seasonal / recurring events:** Clean event name without the year, e.g. `"Starlight Celebration"`, `"Heavensturn"`, `"Moogle Treasure Trove"`, `"Make It Rain Campaign"`.
- **Collaborations:** Event title, e.g. `"Keybound Brawler"`, `"Yo-kai Watch"`, `"The Maiden's Rhapsody"`.
- **Broadcasts:** `"Letter from the Producer LIVE"` and `"FanFest <City> Keynote"`.
- **Patches:** `"Patch 7.58"`, `"Patch 8.0 (Evercold) - EA"`, `"Patch 8.0 (Evercold)"`.

## Working with timestamps

All `start` and `end` values in `countdowns.json` are **ISO-8601 UTC strings ending in `Z`** (e.g. `"2026-12-17T08:00:00Z"`). `web/shared/data/news.ts` converts them to Unix epoch seconds at import time.

FFXIV NA Lodestone timezone conventions:
- **PST** (winter, Nov–Mar) is `UTC-8` (`12:00 a.m. PST` → `08:00:00Z`).
- **PDT** (summer, Mar–Nov) is `UTC-7` (`1:00 a.m. PDT` → `08:00:00Z`).
- **GMT** on Lodestone is always `UTC+0`.
- **Rounding `:59` end times:** Lodestone event end times like `6:59 a.m. PST` or `11:59 p.m. PST` are rounded up 1 minute to `:00` (`15:00:00Z` / `08:00:00Z`) for cleaner tooltips.

## Verification

After editing `web/shared/data/countdowns.json`, run the checks from `web/` (or from the repo root):

```sh
npm run lint
npm run typecheck
npm run test
```
