/**
 * All Worlds Maintenance window tracked by global banners and the updates popover.
 * See `web/docs/countdowns.md` for full maintenance and countdown update instructions.
 */
export interface MaintenanceWindow {
  /** Set to `false` before a patch maintenance and flip to `true` once XIV ToDo data is updated. */
  updated: boolean;
  /** Unix timestamp in UTC seconds when maintenance begins. */
  start: number;
  /** Unix timestamp in UTC seconds when maintenance is scheduled to end. */
  end: number;
}

/** Category icon and badge label for a countdown entry. */
export type CountdownType = "event" | "keynote" | "patch";

/**
 * A scheduled or active FFXIV event, broadcast, or patch shown in the timers popover.
 * All timestamps are Unix epoch seconds in UTC (never milliseconds).
 */
export interface CountdownItem {
  /** Stable unique slug used as Vue list key (e.g. `"starlight-celebration-2026"`). */
  id: string;
  /** Short display title shown in the UI (e.g. `"Patch 8.0 (Evercold) - EA"`). */
  title: string;
  type: CountdownType;
  /** Unix timestamp in UTC seconds when the item starts or releases. */
  start?: number;
  /**
   * Unix timestamp in UTC seconds when the item ends.
   * Omit for patches and open-ended items so they display "Currently available" once live.
   */
  end?: number;
  /** Optional official Lodestone or FFXIV site URL for the "More details" link. */
  url?: string;
}

export type NewsSegment =
  | { type: "text"; text: string }
  | { type: "link"; label: string; to: string; external?: boolean };

export interface NewsEntry {
  id: number;
  title: string;
  published: string;
  segments: NewsSegment[];
}

export interface SiteNewsData {
  maintenance: MaintenanceWindow;
  /** Increment when updating countdowns so signed-in users see the unread indicator. */
  latestCountdownID: number;
  countdowns: CountdownItem[];
  /** Must match `news[0].id`. */
  latestID: number;
  news: NewsEntry[];
}

export const SITE_LINKS = {
  discord: "https://discord.gg/zfzhKhG3zj",
  github: "https://github.com/olivi-eh/xivtodo",
  bluesky: "https://bsky.app/profile/xivtodo.com",
  kofi: "https://ko-fi.com/olivi_eh",
  crowdin: "https://crowdin.com/project/xiv-todo/",
  contact: "https://forms.gle/2t5nLB28xDyi3Tn6A",
  author: "https://olivi-eh.dev",
  artist: "https://bsky.app/profile/churubirb.bsky.social",
} as const;

export const SITE_NEWS: SiteNewsData = {
  maintenance: {
    updated: true,
    start: 1796637600, // 2026-12-07 10:00 UTC (02:00 PST)
    end: 1796724000, // 2026-12-08 10:00 UTC (02:00 PST)
  },
  latestCountdownID: 51,
  countdowns: [
    {
      id: "starlight-celebration-2026",
      title: "Starlight Celebration",
      type: "event",
      url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/e49cb16993867b4bea7624e0ffe3a94a7fd3aca8",
      start: 1797494400, // 2026-12-17 08:00 UTC (00:00 PST)
      end: 1798729200, // 2026-12-31 15:00 UTC (07:00 PST, rounded from 06:59)
    },
    {
      id: "moogle-treasure-trove-2026-12",
      title: "Moogle Treasure Trove",
      type: "event",
      url: "https://na.finalfantasyxiv.com/lodestone/special/mogmog-collection/202612/v261tbo7cq",
      start: 1796112000, // 2026-12-01 08:00 UTC (00:00 PST)
      end: 1799740800, // 2027-01-12 08:00 UTC (00:00 PST, rounded from Jan 11 23:59)
    },
    {
      id: "keybound-brawler",
      title: "Keybound Brawler",
      type: "event",
      url: "https://na.finalfantasyxiv.com/lodestone/special/keybound_brawler/",
      start: 1793174400, // 2026-10-28 08:00 UTC (01:00 PDT)
      end: 1803027600, // 2027-02-19 09:00 UTC (01:00 PST, until Patch 8.0 release; tighten when 8.0 maintenance is posted)
    },
    {
      id: "patch-7-58",
      title: "Patch 7.58",
      type: "patch",
      url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/27a249e737d7b041332c7018949035b03d62c081",
      start: 1794304800, // 2026-11-10 10:00 UTC (02:00 PST)
    },
    {
      id: "patch-8-0-ea",
      title: "Patch 8.0 (Evercold) - EA",
      type: "patch",
      url: "https://na.finalfantasyxiv.com/evercold/",
      start: 1803027600, // 2027-02-19 09:00 UTC (01:00 PST)
    },
    {
      id: "patch-8-0",
      title: "Patch 8.0 (Evercold)",
      type: "patch",
      url: "https://na.finalfantasyxiv.com/evercold/",
      start: 1803373200, // 2027-02-23 09:00 UTC (01:00 PST)
    },
  ],
  latestID: 250214,
  news: [
    {
      id: 250214,
      title: "Update on checklist issues",
      published: "February 14, 2025",
      segments: [
        {
          type: "text",
          text: "A few people have reported issues with the checklist not updating properly. I've made some changes to the backend to hopefully fix this issue. If you still encounter issues, please let me know! Thank you for your patience.",
        },
      ],
    },
    {
      id: 240627,
      title: "Release of Dawntrail",
      published: "June 27, 2024",
      segments: [
        {
          type: "text",
          text: "After a two and a half years wait, Dawntrail is finally at our doorstep! I've updated XIV ToDo with placeholders for the new content, which will be updated in the coming days. Any content name considered spoilers will be blurred by default, as always. If you encounter any issues, please let me know! In the meantime, happy new expansion!",
        },
      ],
    },
    {
      id: 240421,
      title: "Theme & styling updates",
      published: "April 21, 2024",
      segments: [
        {
          type: "text",
          text: "While waiting for Dawntrail, I've spent some time cleaning up XIV ToDo (and fixing a few issues). More visibly, I've tweaked the styling of the site (text, layout, etc.) and added a light theme, which you can try from the settings page. Do let me know if you have any feedback or issues with either of the current themes, or if you have any ideas for another palette theme!",
        },
      ],
    },
    {
      id: 231003,
      title: "Release of patch 6.5",
      published: "October 3, 2023",
      segments: [
        {
          type: "text",
          text: "Patch 6.5 is now live, and XIV ToDo has been updated with the new content! As always, let me know if you encounter any issues. Thank you for your support!",
        },
      ],
    },
    {
      id: 230523,
      title: "Release of patch 6.4",
      published: "May 23, 2023",
      segments: [
        {
          type: "text",
          text: "Patch 6.4 is now live, and XIV ToDo has been updated with the new content! As always, let me know if you encounter any issues. Thank you for your support!",
        },
      ],
    },
    {
      id: 230321,
      title: "XIV ToDo localization",
      published: "March 21, 2023",
      segments: [
        {
          type: "text",
          text: "I had been asked a few times whether it was possible to have XIV ToDo in other languages, but I had not had the time to work on it... Until now! I'm happy to announce that I've finally set-up a localization system tied with Crowdin. If you are interested in helping out, please visit ",
        },
        {
          type: "link",
          label: "the Crowdin project",
          to: "https://crowdin.com/project/xiv-todo",
          external: true,
        },
        {
          type: "text",
          text: " and sign up! For more details or to get help, I created a #translation channel in the ",
        },
        {
          type: "link",
          label: "Discord server",
          to: SITE_LINKS.discord,
          external: true,
        },
        {
          type: "text",
          text: ". Thank you for your support!",
        },
      ],
    },
    {
      id: 230110,
      title: "Happy year 2023!",
      published: "January 10, 2023",
      segments: [
        {
          type: "text",
          text: "A few days late, but happy year 2023 to all! XIV ToDo is now updated with 6.3 content. As always, let me know of any issues! Additionally, there seem to be some intermittent issues with signing in. If such issue happen, please try again 30-60 minutes later -- I am looking into it. Thank you everyone for supporting me and enjoying this tool!",
        },
      ],
    },
    {
      id: 220612,
      title: "Encounter & questline manual tracking",
      published: "June 12, 2022",
      segments: [
        {
          type: "text",
          text: "Another weekend, another long-awaited feature is here! Is the automatic encounter & questline tracker not working quite right? You can now mark those as cleared manually! Just click on the question mark icon besides the questline or encounter! (Bonus points: I've also added all of the Guildhests in the list of ARR encounters.)",
        },
      ],
    },
    {
      id: 220525,
      title: "Checklist customization",
      published: "May 25, 2022",
      segments: [
        {
          type: "text",
          text: "Hi all! It's been a (very) long time coming, but I've just published a few additional QoL features and tweaks for the checklists, including the long-awaited feature of being able to sort / move checklist items around! Try it out and let me know what you think! You can move checklist items by clicking the green 'Customize' button and drag-and-dropping items around.",
        },
      ],
    },
    {
      id: 220313,
      title: "Implementation of accounts system",
      published: "March 13, 2022",
      segments: [
        {
          type: "text",
          text: "Following a small break due to me going through Endwalker and a busy season at work, I have an important update: XIV ToDo now supports Discord sign-ins! This means that your data is stored on the cloud instead of your local device, allowing you to sign in from multiple devices at once. This required a lot of work behind the scenes, and has two big implications: it costs me more due to the additional infrastructure, and everyone has a 'fresh slate' and will need to re-add their characters and re-do their checklists. I apologize for the inconvenience. Lastly, I now have a ",
        },
        {
          type: "link",
          label: "Discord",
          to: SITE_LINKS.discord,
          external: true,
        },
        {
          type: "text",
          text: " server in addition of the ",
        },
        {
          type: "link",
          label: "Bluesky",
          to: SITE_LINKS.bluesky,
          external: true,
        },
        {
          type: "text",
          text: " account. As always, thank you for your support and patience!",
        },
      ],
    },
    {
      id: 211202,
      title: "Release of Endwalker",
      published: "December 2, 2021",
      segments: [
        {
          type: "text",
          text: "With Endwalker's impending release, I've started to add placeholders for the various additions that the expansion brings. I am working hard to make sure that XIV ToDo gets updated with Endwalker content as soon as possible! In the meantime, I hope to see you all once the game is up and running again!",
        },
      ],
    },
    {
      id: 210924,
      title: "Rate-limiting update #2",
      published: "September 24, 2021",
      segments: [
        {
          type: "text",
          text: "After a week of work, I've just updated XIV ToDo to fix a handful of issues that were reported. You will notice that your characters will auto-update the first time the page is loaded after this update; this is normal. Additionally, I've scaled up my infrastructure to be able to accomodate for unexpected influx of users. Thank you for your support!",
        },
      ],
    },
    {
      id: 210917,
      title: "Rate-limiting update #1",
      published: "September 17, 2021",
      segments: [
        {
          type: "text",
          text: "Following yesterday's update, things have started to calm down a bit and the API seems to be returning slightly more consistent results. Adding characters should be a smoother experience now. That said, the API is still not 100% consistent and I am still working on stabilization before I move on to new features. Feel free to keep making full use of the ",
        },
        {
          type: "link",
          label: "Checklist",
          to: "/checklist",
          external: false,
        },
        {
          type: "text",
          text: " page in the meantime, since that feature doesn't rely on Lodestone. Again, thank you for your patience!",
        },
      ],
    },
    {
      id: 210916,
      title: "Lodestone rate-limiting",
      published: "September 16, 2021",
      segments: [
        {
          type: "text",
          text: "Firstly, thank you all for your support and interest! After the traction this site has gotten from a ",
        },
        {
          type: "link",
          label: "Reddit thread",
          to: "https://www.reddit.com/r/ffxiv/comments/powkci/overwhelmed_with_the_amount_of_content_and_not/",
          external: true,
        },
        {
          type: "text",
          text: ", the API I use to get information from Lodestone is getting rate-limited by the amount of people trying out XIV ToDo at the same time. Unfortunately, this means that the Lodestone is returning errors and incomplete data-sets. As such, you may be unable to add a character or get a complete and accurate view of your progression until the load stabilizes. I am looking into mitigating this issue in the future, but in the meantime please try refreshing your characters again later. Thank you!",
        },
      ],
    },
  ],
};
