import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
export const launches = sqliteTable('launches', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  wish: text('wish').notNull(),
  color: text('color').notNull(),
  shape: text('shape').notNull(),
  client: text('client').notNull(),
  walletAddress: text('wallet_address'),
  balanceAtomic: text('balance_atomic'),
  tokenDecimals: integer('token_decimals'),
  holder: integer('holder', {mode:'boolean'}).notNull().default(false),
  createdAt: integer('created_at').notNull()
}, (table) => [index('launch_time_idx').on(table.createdAt), index('launch_client_idx').on(table.client, table.createdAt), index('launch_wallet_idx').on(table.walletAddress,table.createdAt)]);

export const walletChallenges = sqliteTable('wallet_challenges', {
  id: text('id').primaryKey(),
  address: text('address').notNull(),
  browserHash: text('browser_hash').notNull(),
  message: text('message').notNull(),
  expiresAt: integer('expires_at').notNull(),
}, table => [index('wallet_challenge_expires_idx').on(table.expiresAt)]);

export const walletSessions = sqliteTable('wallet_sessions', {
  tokenHash: text('token_hash').primaryKey(),
  address: text('address').notNull(),
  expiresAt: integer('expires_at').notNull(),
  checkedMint: text('checked_mint').notNull().default(''),
  balanceAtomic: text('balance_atomic'),
  tokenDecimals: integer('token_decimals'),
  holderStatus: text('holder_status').notNull().default('pending'),
  checkedAt: integer('checked_at').notNull().default(0),
}, table => [index('wallet_session_expires_idx').on(table.expiresAt)]);

// One like per signed wallet per wish, regardless of how many wishes it posted.
export const wishLikes = sqliteTable('wish_likes', {
  wishId: text('wish_id').notNull().references(()=>launches.id),
  voter: text('voter').notNull(),
}, table => [uniqueIndex('wish_voter_unique').on(table.wishId,table.voter)]);
