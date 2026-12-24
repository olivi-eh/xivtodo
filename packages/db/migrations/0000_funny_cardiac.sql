CREATE TABLE `character_collections` (
	`lodestone_id` integer NOT NULL,
	`kind` text NOT NULL,
	`data` text NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`lodestone_id`, `kind`),
	FOREIGN KEY (`lodestone_id`) REFERENCES `characters`(`lodestone_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `characters` (
	`lodestone_id` integer PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`world` text DEFAULT '' NOT NULL,
	`dc` text DEFAULT '' NOT NULL,
	`avatar` text DEFAULT '' NOT NULL,
	`portrait` text DEFAULT '' NOT NULL,
	`bio` text DEFAULT '' NOT NULL,
	`nameday` text DEFAULT '' NOT NULL,
	`gender` integer DEFAULT 0 NOT NULL,
	`race_id` integer,
	`tribe_id` integer,
	`guardian_id` integer,
	`town_id` integer,
	`free_company_id` text,
	`free_company_name` text,
	`grand_company_id` integer,
	`grand_company_rank_id` integer,
	`job_levels` text DEFAULT '{}' NOT NULL,
	`profile_public` integer DEFAULT true NOT NULL,
	`achievements_private` integer DEFAULT false NOT NULL,
	`total_achievements` integer DEFAULT 0 NOT NULL,
	`total_achievement_points` integer DEFAULT 0 NOT NULL,
	`playing_since` integer,
	`is_public` integer DEFAULT false NOT NULL,
	`verified_owner_user_id` text,
	`last_scraped_at` integer,
	`is_invalid` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`verified_owner_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_characters_verified_owner` ON `characters` (`verified_owner_user_id`);--> statement-breakpoint
CREATE TABLE `checklist_items` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`lodestone_id` integer NOT NULL,
	`kind` text NOT NULL,
	`item_key` text,
	`custom_label` text,
	`position` integer DEFAULT 0 NOT NULL,
	`hidden` integer DEFAULT false NOT NULL,
	`last_completed_at` integer,
	FOREIGN KEY (`user_id`,`lodestone_id`) REFERENCES `user_characters`(`user_id`,`lodestone_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_checklist_user_char_kind` ON `checklist_items` (`user_id`,`lodestone_id`,`kind`,`position`);--> statement-breakpoint
CREATE TABLE `oauth_accounts` (
	`provider` text NOT NULL,
	`provider_user_id` text NOT NULL,
	`user_id` text NOT NULL,
	`provider_username` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`provider`, `provider_user_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_oauth_accounts_user_id` ON `oauth_accounts` (`user_id`);--> statement-breakpoint
CREATE TABLE `scrape_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`lodestone_id` integer NOT NULL,
	`requested_by_user_id` text,
	`workflow_instance_id` text,
	`mode` text DEFAULT 'full' NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`error_code` text,
	`error_message` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`completed_at` integer,
	FOREIGN KEY (`requested_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_scrape_jobs_char_status` ON `scrape_jobs` (`lodestone_id`,`status`);--> statement-breakpoint
CREATE INDEX `idx_scrape_jobs_created_at` ON `scrape_jobs` (`created_at`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id_hash` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`device_label` text NOT NULL,
	`last_used_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_sessions_user_id` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_sessions_expires_at` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `user_characters` (
	`user_id` text NOT NULL,
	`lodestone_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`encounter_ids` text DEFAULT '[]' NOT NULL,
	`added_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `lodestone_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lodestone_id`) REFERENCES `characters`(`lodestone_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_user_characters_user_pos` ON `user_characters` (`user_id`,`position`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`claim_code` text NOT NULL,
	`settings` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
