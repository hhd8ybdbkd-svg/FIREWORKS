CREATE TABLE `wish_likes` (
	`wish_id` text NOT NULL,
	`voter` text NOT NULL,
	FOREIGN KEY (`wish_id`) REFERENCES `launches`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wish_voter_unique` ON `wish_likes` (`wish_id`,`voter`);