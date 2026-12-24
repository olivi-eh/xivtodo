// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="../../worker-configuration.d.ts" />

export interface LitestoneRpcProfile {
  lodestoneId: number;
  name: string;
  world: string;
  dc: string;
  avatar: string;
  portrait: string;
  bio: string;
  profilePublic: boolean;
}

export interface LitestoneRpcOutput {
  result: {
    profile: LitestoneRpcProfile;
    jobLevels: Record<string, number>;
    scrapedAt: number;
  };
}

export interface LitestoneServiceBinding {
  scrapeCharacter(characterId: number, mode?: "full" | "basic"): Promise<LitestoneRpcOutput>;
}

export interface ScrapeQueueMessage {
  jobId: string;
  characterId: number;
  mode: "full" | "basic";
}

export type AppCloudflareEnv = Omit<Env, "LITESTONE" | "SCRAPE_QUEUE"> & {
  LITESTONE?: LitestoneServiceBinding;
  SCRAPE_QUEUE?: Queue<ScrapeQueueMessage>;
};

declare module "h3" {
  interface H3EventContext {
    cloudflare?: {
      request: Request;
      env: AppCloudflareEnv;
      context: ExecutionContext;
    };
  }
}

export {};
