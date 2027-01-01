CREATE TABLE `financial_account` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`template` text NOT NULL,
	`account_number` text,
	`currency` text DEFAULT 'PHP' NOT NULL,
	`starting_balance_minor` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `financial_account_user_idx` ON `financial_account` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `financial_account_user_name_idx` ON `financial_account` (`user_id`,lower("name"));