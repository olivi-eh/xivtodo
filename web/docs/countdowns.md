# Updating countdowns and maintenance

Countdowns, maintenance windows, and site news in XIV ToDo v2 are statically defined in [`web/shared/data/news.ts`](../shared/data/news.ts) (`SITE_NEWS`).

## Where countdowns appear in the app

- **Timers & updates popover** ([`web/app/components/AppUpdatesPopover.vue`](../app/components/AppUpdatesPopover.vue)): Displays live daily/weekly resets, Eorzea Time, active or upcoming world maintenance, and every entry in `SITE_NEWS.countdowns`.
- **Global maintenance banner** ([`web/app/components/AppGlobalBanners.vue`](../app/components/AppGlobalBanners.vue)): Shows site-wide alerts driven by `SITE_NEWS.maintenance`.
- **Home dashboard preview** ([`web/app/components/home/HomeDashboard.vue`](../app/components/home/HomeDashboard.vue)): Highlights the first non-ended entry from `SITE_NEWS.countdowns`.
- **Unread indicator** ([`web/app/composables/usePanels.ts`](../app/composables/usePanels.ts)): Displays an unread dot on the header bell icon whenever a signed-in user's `latestCountdownSeen` is lower than `SITE_NEWS.latestCountdownID`.

## Data schema

### Maintenance window (`SITE_NEWS.maintenance`)

```ts
maintenance: {
  updated: true,
  start: 1796637600, // 2026-12-07 10:00 UTC (02:00 PST)
  end: 1796724000, // 2026-12-08 10:00 UTC (02:00 PST)
}
```

| Field | Type | Behavior |
|---|---|---|
| `start` | `number` | Unix epoch **seconds** (UTC) when All Worlds Maintenance starts. Within 48 hours before `start`, `AppGlobalBanners` shows an info banner ("upcoming Lodestone maintenance"). |
| `end` | `number` | Unix epoch **seconds** (UTC) when maintenance ends. While `start <= now < end`, both the global warning banner and the popover maintenance card are shown. Once `now >= end`, the popover hides the maintenance card. |
| `updated` | `boolean` | Controls the post-maintenance banner. Set to `false` when adding a content-patch maintenance window so users see *"Lodestone maintenance has ended, but XIV ToDo is not yet fully updated"* once servers return. Flip back to `true` after XIV ToDo's game data is updated for the patch. |

### Unread counter (`SITE_NEWS.latestCountdownID`)

Increment `latestCountdownID` by `1` whenever you add new countdowns or make a notable schedule update so returning signed-in users see the unread indicator on the Timers tab. You can leave it unchanged for minor typo or URL fixes.

### Countdown items (`SITE_NEWS.countdowns`)

```ts
{
  id: "starlight-celebration-2026",
  title: "Starlight Celebration",
  type: "event",
  url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/e49cb16993867b4bea7624e0ffe3a94a7fd3aca8",
  start: 1797494400, // 2026-12-17 08:00 UTC (00:00 PST)
  end: 1798729200, // 2026-12-31 15:00 UTC (07:00 PST)
}
```

| Field | Required | Description |
|---|---|---|
| `id` | Yes | Unique kebab-case slug used as the Vue list key (e.g. `"starlight-celebration-2026"`, `"patch-8-0-ea"`). |
| `title` | Yes | Concise display title (see naming conventions below). |
| `type` | Yes | One of `"event"`, `"keynote"`, or `"patch"`. |
| `start` | Recommended | Unix epoch **seconds** (UTC) when the item starts or releases. |
| `end` | Conditional | Unix epoch **seconds** (UTC) when the item ends. Set for timed events and broadcasts; **omit** for patches so they stay "Currently available" once released. |
| `url` | Optional | Official NA Lodestone or FFXIV promo page URL for the "More details" link. |

### Countdown types

| `type` | Icon | When to use |
|---|---|---|
| `"event"` | Calendar (`i-fa-solid-calendar-days`) | Seasonal events (Starlight Celebration, Heavensturn, Moonfire Faire, etc.), Moogle Treasure Trove, Make It Rain, and limited-time collaboration events (e.g. Keybound Brawler, Yo-kai Watch, Fall Guys). |
| `"keynote"` | TV (`i-fa-solid-tv`) | Fan Festival keynotes and Letter from the Producer LIVE broadcasts. Always include both `start` and an estimated `end` (~2 hours for Live Letters / keynotes). |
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

Keep `SITE_NEWS.countdowns` tidy by removing ended events when you update the list, and order entries consistently:

1. **Active and upcoming events / keynotes first**, roughly ordered by soonest `end` (or soonest `start` for upcoming items). Note that `HomeDashboard.vue` previews the first non-ended entry in the array.
2. **Current live patch** (no `end`, showing *"Currently available"*).
3. **Upcoming patches / expansion releases** in chronological order.

Naming patterns used across XIV ToDo:

- **Seasonal / recurring events:** Use the clean event name without the year, e.g. `"Starlight Celebration"`, `"Heavensturn"`, `"Moogle Treasure Trove"`, `"Make It Rain Campaign"`.
- **Collaborations:** Use the event title, e.g. `"Keybound Brawler"`, `"Yo-kai Watch"`, `"The Maiden's Rhapsody"`.
- **Broadcasts:** `"Letter from the Producer LIVE"` (or with part number) and `"FanFest <City> Keynote"`.
- **Patches:** `"Patch 7.58"`, `"Patch 8.0 (Evercold) - EA"`, `"Patch 8.0 (Evercold)"`.

## Finding current events, patches, and maintenance

Check official NA Lodestone announcements before updating `SITE_NEWS`:

- **Lodestone Topics** (events, patches, Live Letters): <https://na.finalfantasyxiv.com/lodestone/topics/>
- **Lodestone Maintenance** (All Worlds Maintenance windows): <https://na.finalfantasyxiv.com/lodestone/news/category/2>
- **Official Lodestone RSS feed:** <https://na.finalfantasyxiv.com/lodestone/news/news.xml>
- **Community JSON API** ([lodestonenews.com](https://lodestonenews.com/), scrapes Lodestone every 10 minutes — useful for quick CLI lookups):

```sh
curl -s "https://lodestonenews.com/news/topics?locale=na&limit=15" | jq '.[] | {title, time, url}'
curl -s "https://lodestonenews.com/news/maintenance?locale=na&limit=10" | jq '.[] | {title, start, end, url}'
```

**What to include:**
- Active and announced seasonal events, Moogle Treasure Trove runs, Make It Rain, and collaboration events.
- Announced FanFest keynotes and Letter from the Producer LIVE streams with confirmed dates.
- The current live patch and any upcoming patches or expansion dates officially announced by Square Enix.
- Upcoming All Worlds Maintenance (not single-world or mog station/companion app maintenance).

**What to skip:**
- Free Login Campaigns, Online Store sales, merch/sweepstakes promos, and PvP season announcements (historically excluded to keep the list focused on playable in-game events and patches).
- Unannounced dates or community guesses.

## Working with timestamps

Every `start` and `end` value in `news.ts` is an integer **Unix timestamp in UTC seconds** (10 digits, e.g. `1797494400`), **not** JavaScript milliseconds (13 digits).

Watch for FFXIV timezone conventions on NA Lodestone posts:
- **PST** (winter, Nov–Mar) is `UTC-8`. Example: `12:00 a.m. PST` = `08:00 UTC`.
- **PDT** (summer, Mar–Nov) is `UTC-7`. Example: `1:00 a.m. PDT` = `08:00 UTC`.
- **GMT** on Lodestone is always `UTC+0` (ignore BST/summer time; Lodestone posts GMT explicitly alongside PDT/PST).
- **Rounding `:59` end times:** Lodestone event end times usually read `6:59 a.m. PST` or `11:59 p.m. PST`. Round up by 1 minute to the top of the hour (`07:00 PST` / `00:00 PST`) for cleaner tooltips.

Always add an inline UTC/Pacific comment beside each timestamp in `news.ts` and verify conversions with Node:

```sh
node -e '
const items = {
  starlightStart: "2026-12-17T08:00:00Z", // Dec 17 00:00 PST
  starlightEnd:   "2026-12-31T15:00:00Z", // Dec 31 07:00 PST (rounded from 06:59)
};
for (const [name, iso] of Object.entries(items)) {
  const sec = Math.floor(new Date(iso).getTime() / 1000);
  console.log(name, sec, new Date(sec * 1000).toISOString());
}
'
```

## Verification

After editing `web/shared/data/news.ts`, run the checks from `web/` (the test suite validates timestamp bounds, `end > start`, unique IDs, and HTTPS URLs):

```sh
npm run lint
npm run typecheck
npm run test
```
