DO $$ BEGIN
 CREATE TYPE "public"."trade_type" AS ENUM('buy', 'sell');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "candlesticks" (
	"id" bigint PRIMARY KEY NOT NULL,
	"token_address" text NOT NULL,
	"open" bigint NOT NULL,
	"high" bigint NOT NULL,
	"low" bigint NOT NULL,
	"close" bigint NOT NULL,
	"volume" bigint NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "comment_emoji_reactions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"user" text NOT NULL,
	"target_comment_id" bigint NOT NULL,
	"emoji" varchar(8) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "comments" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"user" text NOT NULL,
	"token_address" text NOT NULL,
	"content" text NOT NULL,
	"reply_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "referral_reward_claims" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"user" text NOT NULL,
	"referrer" text,
	"amount" bigint NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "referrer_stats" (
	"referrer" text PRIMARY KEY NOT NULL,
	"referred_count" integer NOT NULL,
	"total_earnings" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "replies" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"user" text NOT NULL,
	"comment_id" bigint NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "seeded_tokens" (
	"token_address" text PRIMARY KEY NOT NULL,
	"raydium_amm_id" text NOT NULL,
	"created_timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "stealth_wallets" (
	"wallet" text NOT NULL,
	"partner" text NOT NULL,
	CONSTRAINT "stealth_wallets_wallet_unique" UNIQUE("wallet")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "token_ath" (
	"token_address" text NOT NULL,
	"ath" integer NOT NULL,
	"current" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "token_ath_token_address_unique" UNIQUE("token_address")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tokens" (
	"address" text PRIMARY KEY NOT NULL,
	"name" varchar(20) NOT NULL,
	"symbol" varchar(10) NOT NULL,
	"description" varchar(256),
	"image_uri" varchar(256) NOT NULL,
	"metadata_uri" varchar(256),
	"socials" jsonb DEFAULT '{}'::jsonb,
	"is_nsfw" boolean DEFAULT false NOT NULL,
	"is_premium" boolean DEFAULT false NOT NULL,
	"bonding_curve" text NOT NULL,
	"creator" text NOT NULL,
	"token_reserve" bigint NOT NULL,
	"sol_reserve" bigint NOT NULL,
	"market_cap" bigint NOT NULL,
	"koth_at" timestamp with time zone,
	"max_buy_wallet" bigint NOT NULL,
	"start_time_unix" integer NOT NULL,
	"is_completed" boolean DEFAULT false NOT NULL,
	"custom_tag_1" boolean DEFAULT false NOT NULL,
	"last_buy_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "trades" (
	"id" bigint PRIMARY KEY NOT NULL,
	"user" text NOT NULL,
	"token_address" text NOT NULL,
	"trade_type" "trade_type" NOT NULL,
	"amount_in" bigint NOT NULL,
	"amount_out" bigint NOT NULL,
	"sol_reserve" bigint NOT NULL,
	"token_reserve" bigint NOT NULL,
	"tokens_per_sol" bigint NOT NULL,
	"transaction_signature" varchar(256) NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "user_referral_nodes" (
	"user" text NOT NULL,
	"referral_node" text,
	CONSTRAINT "user_referral_nodes_user_unique" UNIQUE("user")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"wallet" text NOT NULL,
	"username" varchar(20) NOT NULL,
	"pfp_url" varchar(256),
	"bio" varchar(256),
	"is_banned" boolean DEFAULT false NOT NULL,
	"referrer" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_wallet_unique" UNIQUE("wallet"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "candlesticks" ADD CONSTRAINT "candlesticks_token_address_tokens_address_fk" FOREIGN KEY ("token_address") REFERENCES "public"."tokens"("address") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "comment_emoji_reactions" ADD CONSTRAINT "comment_emoji_reactions_user_users_wallet_fk" FOREIGN KEY ("user") REFERENCES "public"."users"("wallet") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "comment_emoji_reactions" ADD CONSTRAINT "comment_emoji_reactions_target_comment_id_comments_id_fk" FOREIGN KEY ("target_comment_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "comments" ADD CONSTRAINT "comments_user_users_wallet_fk" FOREIGN KEY ("user") REFERENCES "public"."users"("wallet") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "comments" ADD CONSTRAINT "comments_token_address_tokens_address_fk" FOREIGN KEY ("token_address") REFERENCES "public"."tokens"("address") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "referral_reward_claims" ADD CONSTRAINT "referral_reward_claims_user_users_wallet_fk" FOREIGN KEY ("user") REFERENCES "public"."users"("wallet") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "replies" ADD CONSTRAINT "replies_user_users_wallet_fk" FOREIGN KEY ("user") REFERENCES "public"."users"("wallet") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "replies" ADD CONSTRAINT "replies_comment_id_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "seeded_tokens" ADD CONSTRAINT "seeded_tokens_token_address_tokens_address_fk" FOREIGN KEY ("token_address") REFERENCES "public"."tokens"("address") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "token_ath" ADD CONSTRAINT "token_ath_token_address_tokens_address_fk" FOREIGN KEY ("token_address") REFERENCES "public"."tokens"("address") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "tokens" ADD CONSTRAINT "tokens_creator_users_wallet_fk" FOREIGN KEY ("creator") REFERENCES "public"."users"("wallet") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "trades" ADD CONSTRAINT "trades_token_address_tokens_address_fk" FOREIGN KEY ("token_address") REFERENCES "public"."tokens"("address") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "user_referral_nodes" ADD CONSTRAINT "user_referral_nodes_user_users_wallet_fk" FOREIGN KEY ("user") REFERENCES "public"."users"("wallet") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
