CREATE TABLE `launches` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`wish` text NOT NULL,
	`color` text NOT NULL,
	`shape` text NOT NULL,
	`client` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `launch_time_idx` ON `launches` (`created_at`);--> statement-breakpoint
CREATE INDEX `launch_client_idx` ON `launches` (`client`,`created_at`);