import { describe, expect, it } from "vitest";
import {
  classifyLodestoneTopic,
  extractLodestoneBodyHtml,
  extractSpecialEventUrl,
  formatPrSummary,
  htmlToPlainText,
  parseEventPost,
  parseLodestoneDateRange,
  parseLodestoneDateTime,
  parseMaintenancePost,
  reconcileCountdowns,
  type FetchedCandidatePost,
} from "../../scripts/lib/countdowns-parser";
import { CountdownsFileSchema, type CountdownsFile } from "../shared/schemas/countdowns";

describe("Lodestone date and HTML parsing", () => {
  it("parses PST, PDT, and GMT date-time strings including 12 a.m./12 p.m. and :59 rounding", () => {
    expect(parseLodestoneDateTime("Thursday, December 17, 2026 at 12:00 a.m. (PST)")).toBe(
      "2026-12-17T08:00:00Z",
    );
    expect(
      parseLodestoneDateTime("Thursday, December 31, 2026 at 6:59 a.m. (PST)", { roundEnd59: true }),
    ).toBe("2026-12-31T15:00:00Z");
    expect(parseLodestoneDateTime("Wednesday, October 28, 2026 at 1:00 a.m. (PDT)")).toBe(
      "2026-10-28T08:00:00Z",
    );
    expect(parseLodestoneDateTime("Nov. 10, 2026 10:00 (GMT)")).toBe("2026-11-10T10:00:00Z");
    expect(parseLodestoneDateTime("Jan. 5, 2027 12:30 p.m. (PST)")).toBe("2027-01-05T20:30:00Z");
  });

  it("parses multi-day and same-day Lodestone date ranges", () => {
    expect(
      parseLodestoneDateRange("Nov. 9, 2026 2:00 a.m. to Nov. 10, 2026 2:00 a.m. (PST)"),
    ).toEqual({
      start: "2026-11-09T10:00:00Z",
      end: "2026-11-10T10:00:00Z",
    });

    expect(parseLodestoneDateRange("Dec. 1, 2026 2:00 a.m. to 6:00 a.m. (PST)")).toEqual({
      start: "2026-12-01T10:00:00Z",
      end: "2026-12-01T14:00:00Z",
    });

    expect(
      parseLodestoneDateRange(
        "From Tuesday, December 1, 2026 at 12:00 a.m. (PST) to Monday, January 11, 2027 at 11:59 p.m. (PST)",
        { roundEnd59: true },
      ),
    ).toEqual({
      start: "2026-12-01T08:00:00Z",
      end: "2027-01-12T08:00:00Z",
    });
  });

  it("strips HTML safely, narrows to article body, and extracts Lodestone special event URLs", () => {
    const html = `
      <html>
        <header><nav>English (US) Français Deutsch</nav></header>
        <main>
          <script>alert("ignore")</script>
          <p>Join the event &amp; visit <a href="https://na.finalfantasyxiv.com/lodestone/special/2027/Heavensturn/abc123xyz0">the special site</a>!</p>
        </main>
      </html>
    `;
    const bodyText = htmlToPlainText(extractLodestoneBodyHtml(html));
    expect(bodyText).toContain("Join the event & visit the special site !");
    expect(bodyText).not.toContain("Français");
    expect(extractSpecialEventUrl(html)).toBe(
      "https://na.finalfantasyxiv.com/lodestone/special/2027/Heavensturn/abc123xyz0",
    );
  });
});

describe("Maintenance and event post parsers", () => {
  it("parses All Worlds patch maintenance and sets isPatchMaintenance=true", () => {
    const parsed = parseMaintenancePost({
      title: "All Worlds Maintenance (Feb. 17-19)",
      url: "https://na.finalfantasyxiv.com/lodestone/news/detail/aaaa1111",
      bodyText: `
        In order to accompany Patch 8.0, we will be performing maintenance on all Worlds.
        [Date & Time]
        Feb. 17, 2027 1:00 a.m. to Feb. 19, 2027 1:00 a.m. (PST)
        [Affected Service]
        FINAL FANTASY XIV
      `,
    });

    expect(parsed).toEqual({
      start: "2027-02-17T09:00:00Z",
      end: "2027-02-19T09:00:00Z",
      isPatchMaintenance: true,
      title: "All Worlds Maintenance (Feb. 17-19)",
      url: "https://na.finalfantasyxiv.com/lodestone/news/detail/aaaa1111",
    });
  });

  it("marks hotfix maintenance as non-patch and ignores single-world / Mog Station notices", () => {
    const hotfix = parseMaintenancePost({
      title: "All Worlds Maintenance (Dec. 1)",
      url: "https://na.finalfantasyxiv.com/lodestone/news/detail/bbbb2222",
      bodyText: `
        To implement Patch 7.58 hotfixes, we will be performing maintenance.
        [Date & Time]
        Dec. 1, 2026 6:00 to 10:00 (GMT)
      `,
    });
    expect(hotfix?.isPatchMaintenance).toBe(false);
    expect(hotfix?.start).toBe("2026-12-01T06:00:00Z");
    expect(hotfix?.end).toBe("2026-12-01T10:00:00Z");

    expect(
      parseMaintenancePost({
        title: "Mog Station Maintenance (Dec. 10)",
        url: "https://na.finalfantasyxiv.com/lodestone/news/detail/cccc3333",
        bodyText: "[Date & Time] Dec. 10, 2026 1:00 a.m. to 3:00 a.m. (PST)",
      }),
    ).toBeNull();

    expect(
      parseMaintenancePost({
        title: "Cactuar World Emergency Maintenance (Dec. 10)",
        url: "https://na.finalfantasyxiv.com/lodestone/news/detail/dddd4444",
        bodyText: "[Date & Time] Dec. 10, 2026 1:00 a.m. to 3:00 a.m. (PST)",
      }),
    ).toBeNull();
  });

  it("classifies Lodestone topics accurately, skipping noise and flagging countdown candidates", () => {
    expect(classifyLodestoneTopic("New Optional Items Available on the Online Store!").action).toBe(
      "skip",
    );
    expect(classifyLodestoneTopic("Free Login Campaign: The Road to Evercold").action).toBe("skip");
    expect(classifyLodestoneTopic("Letter from the Producer LIVE Part XCIV Digest Released").action).toBe(
      "skip",
    );

    expect(classifyLodestoneTopic("Heavensturn Begins December 31!")).toMatchObject({
      action: "candidate",
      suggestedType: "event",
    });
    expect(classifyLodestoneTopic("Letter from the Producer LIVE Part XCV Announced!")).toMatchObject({
      action: "candidate",
      suggestedType: "keynote",
    });
    expect(classifyLodestoneTopic("Patch 8.0 Notes Released")).toMatchObject({
      action: "candidate",
      suggestedType: "patch",
    });
  });

  it("parses a seasonal event post using the linked special event page", () => {
    const parsed = parseEventPost({
      title: "Heavensturn Begins December 31!",
      url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/11112222",
      bodyText: "Check the special site for details.",
      specialUrl: "https://na.finalfantasyxiv.com/lodestone/special/2027/Heavensturn/xyz987",
      specialBodyText:
        "Event Schedule: From Thursday, December 31, 2026 at 7:00 a.m. to Friday, January 15, 2027 at 6:59 a.m. (PST)",
    });

    expect(parsed).toEqual({
      id: "heavensturn-2026",
      title: "Heavensturn",
      type: "event",
      url: "https://na.finalfantasyxiv.com/lodestone/special/2027/Heavensturn/xyz987",
      start: "2026-12-31T15:00:00Z",
      end: "2027-01-15T15:00:00Z",
    });
  });
});

describe("Countdowns reconciliation and schema validation", () => {
  const baseFile: CountdownsFile = {
    maintenance: {
      updated: true,
      start: "2026-12-07T10:00:00Z",
      end: "2026-12-08T10:00:00Z",
    },
    latestCountdownID: 51,
    countdowns: [
      {
        id: "starlight-celebration-2026",
        title: "Starlight Celebration",
        type: "event",
        url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/starlight2026",
        start: "2026-12-17T08:00:00Z",
        end: "2026-12-31T15:00:00Z",
      },
      {
        id: "patch-7-58",
        title: "Patch 7.58",
        type: "patch",
        url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/patch758",
        start: "2026-11-10T10:00:00Z",
      },
    ],
    pendingReview: [],
    ignoredUrls: ["https://na.finalfantasyxiv.com/lodestone/topics/detail/ignored999"],
  };

  it("prunes events ended >48h ago, adds parsed events, and bumps latestCountdownID once", () => {
    const posts: FetchedCandidatePost[] = [
      {
        id: "heavensturn",
        kind: "topic",
        title: "Heavensturn Begins December 31!",
        url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/heavensturn2027",
        publishedAt: "2026-12-26T08:00:00Z",
        bodyText:
          "From Thursday, December 31, 2026 at 7:00 a.m. to Friday, January 15, 2027 at 6:59 a.m. (PST)",
      },
    ];

    // Now is Jan 3, 2027 -> Starlight ended Dec 31 (>48h ago) and should be pruned
    const result = reconcileCountdowns(baseFile, posts, new Date("2027-01-03T12:00:00Z"));
    expect(result.summary.removed.map((c) => c.id)).toEqual(["starlight-celebration-2026"]);
    expect(result.summary.added.map((c) => c.id)).toEqual(["heavensturn-2026"]);
    expect(result.next.latestCountdownID).toBe(52);
    expect(result.next.countdowns.map((c) => c.id)).toEqual(["heavensturn-2026", "patch-7-58"]);
  });

  it("surfaces unparsed candidates in pendingReview without bumping latestCountdownID and skips ignoredUrls", () => {
    const posts: FetchedCandidatePost[] = [
      {
        id: "lpl95",
        kind: "topic",
        title: "Letter from the Producer LIVE Part XCV Announced!",
        url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/lpl95",
        publishedAt: "2026-12-26T08:00:00Z",
        bodyText: "Broadcast planned for early January 2027. Exact schedule TBA.",
      },
      {
        id: "ignored",
        kind: "topic",
        title: "Special Collaboration Event Announced",
        url: "https://na.finalfantasyxiv.com/lodestone/topics/detail/ignored999/",
        publishedAt: "2026-12-26T08:00:00Z",
        bodyText: "Should be ignored.",
      },
    ];

    const result = reconcileCountdowns(baseFile, posts, new Date("2026-12-27T12:00:00Z"));
    expect(result.summary.fileChanged).toBe(true);
    expect(result.summary.countdownsChanged).toBe(false);
    expect(result.next.latestCountdownID).toBe(51);
    expect(result.next.pendingReview).toHaveLength(1);
    expect(result.next.pendingReview[0]?.url).toBe(
      "https://na.finalfantasyxiv.com/lodestone/topics/detail/lpl95",
    );

    const summary = formatPrSummary(result.summary);
    expect(summary).toContain("Maybe — needs manual review");
    expect(summary).toContain("Letter from the Producer LIVE Part XCV Announced!");

    // Re-running with the same posts is a clean no-op
    const secondRun = reconcileCountdowns(result.next, posts, new Date("2026-12-27T13:00:00Z"));
    expect(secondRun.summary.fileChanged).toBe(false);
  });

  it("rejects invalid countdowns.json structures via CountdownsFileSchema", () => {
    expect(
      CountdownsFileSchema.safeParse({
        ...baseFile,
        maintenance: {
          updated: true,
          start: "2026-12-08T10:00:00Z",
          end: "2026-12-07T10:00:00Z",
        },
      }).success,
    ).toBe(false);

    expect(
      CountdownsFileSchema.safeParse({
        ...baseFile,
        countdowns: [
          {
            id: "bad-url",
            title: "Bad URL",
            type: "event",
            url: "http://insecure.example.com",
            start: "2026-12-17T08:00:00Z",
          },
        ],
      }).success,
    ).toBe(false);

    expect(
      CountdownsFileSchema.safeParse({
        ...baseFile,
        countdowns: [baseFile.countdowns[0]!, baseFile.countdowns[0]!],
      }).success,
    ).toBe(false);
  });
});
