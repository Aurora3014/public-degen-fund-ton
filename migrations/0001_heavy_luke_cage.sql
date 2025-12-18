ALTER TABLE "seeded_tokens" ALTER COLUMN "raydium_amm_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "trades" ALTER COLUMN "id" SET DATA TYPE serial;