CREATE TABLE "transfer" (
	"id" text PRIMARY KEY NOT NULL,
	"sender_id" text NOT NULL,
	"recipient_id" text NOT NULL,
	"source_account_id" text NOT NULL,
	"source_account_name" text NOT NULL,
	"recipient_account_id" text NOT NULL,
	"recipient_account_name" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"note" text,
	"status" text DEFAULT 'completed' NOT NULL,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "transfer_amount_positive" CHECK ("transfer"."amount_cents" > 0),
	CONSTRAINT "transfer_not_to_self" CHECK ("transfer"."sender_id" <> "transfer"."recipient_id")
);
--> statement-breakpoint
ALTER TABLE "transfer" ADD CONSTRAINT "transfer_sender_id_user_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer" ADD CONSTRAINT "transfer_recipient_id_user_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "transfer_sender_id_idx" ON "transfer" USING btree ("sender_id","created_at");--> statement-breakpoint
CREATE INDEX "transfer_recipient_id_idx" ON "transfer" USING btree ("recipient_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "transfer_sender_idempotency_key_idx" ON "transfer" USING btree ("sender_id","idempotency_key");