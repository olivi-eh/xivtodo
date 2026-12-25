import { z } from "zod";
import rawSelectors from "../../data/selectors.json" with { type: "json" };

export const SelectorsSchema = z.object({
  userAgents: z.object({
    desktop: z.string().min(1),
    mobile: z.string().min(1),
  }),
  paths: z.object({
    profile: z.string().includes("{id}"),
    classJob: z.string().includes("{id}"),
    achievements: z.string().includes("{id}"),
    achievementsPage: z.string().includes("{id}").includes("{page}"),
    mounts: z.string().includes("{id}"),
    minions: z.string().includes("{id}"),
  }),
  profile: z.object({
    name: z.string().min(1),
    world: z.string().min(1),
    avatar: z.string().min(1),
    portraitLink: z.string().min(1),
    portraitImg: z.string().min(1),
    bio: z.string().min(1),
    activeClassJobMarker: z.string().min(1),
    profileBlock: z.string().min(1),
    profileBlockTitle: z.string().min(1),
    profileBlockName: z.string().min(1),
    profileBlockBirth: z.string().min(1),
    freeCompanyLink: z.string().min(1),
    jobLevelItem: z.string().min(1),
    worldRegex: z.string().min(1),
    freeCompanyIdRegex: z.string().min(1),
  }),
  classJob: z.object({
    standardJobItem: z.string().min(1),
    exploratoryBlock: z.string().min(1),
    exploratoryLevel: z.string().min(1),
    exploratoryName: z.string().min(1),
    eurekaIcon: z.string().min(1),
    bozjaIcon: z.string().min(1),
    occultCrescentIcon: z.string().min(1),
  }),
  achievements: z.object({
    privateMarker: z.string().min(1),
    totalCount: z.string().min(1),
    totalPoints: z.string().min(1),
    pagerCurrent: z.string().min(1),
    entry: z.string().min(1),
    timeScript: z.string().min(1),
    detailIdRegex: z.string().min(1),
    strftimeRegex: z.string().min(1),
    totalCountRegex: z.string().min(1),
    pagerRegex: z.string().min(1),
  }),
  mounts: z.object({
    container: z.string().min(1),
    total: z.string().min(1),
    name: z.string().min(1),
    emptyMarker: z.string().min(1),
    totalRegex: z.string().min(1),
  }),
  minions: z.object({
    container: z.string().min(1),
    total: z.string().min(1),
    name: z.string().min(1),
    emptyMarker: z.string().min(1),
    totalRegex: z.string().min(1),
  }),
});

export type SelectorsConfig = z.infer<typeof SelectorsSchema>;

export const selectors: SelectorsConfig = rawSelectors;

export function formatLodestonePath(template: string, params: Record<string, string | number>): string {
  let out = template;
  for (const [key, value] of Object.entries(params)) {
    out = out.replaceAll(`{${key}}`, String(value));
  }
  return out;
}
