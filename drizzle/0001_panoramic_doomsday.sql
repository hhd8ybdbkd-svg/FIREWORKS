CREATE TABLE `wallet_challenges` (
	`id` text PRIMARY KEY NOT NULL,
	`address` text NOT NULL,
	`browser_hash` text NOT NULL,
	`message` text NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `wallet_challenge_expires_idx` ON `wallet_challenges` (`expires_at`);--> statement-breakpoint
CREATE TABLE `wallet_sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`address` text NOT NULL,
	`expires_at` integer NOT NULL,
	`checked_mint` text DEFAULT '' NOT NULL,
	`holder_status` text DEFAULT 'pending' NOT NULL,
	`checked_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `wallet_session_expires_idx` ON `wallet_sessions` (`expires_at`);--> statement-breakpoint
ALTER TABLE `launches` ADD `wallet_address` text;--> statement-breakpoint
ALTER TABLE `launches` ADD `holder` integer DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX `launch_wallet_idx` ON `launches` (`wallet_address`,`created_at`);