CREATE TABLE "donor_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"organization" varchar(160),
	"email" varchar(254) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"donation_type" varchar(32) NOT NULL,
	"city" varchar(80) NOT NULL,
	"details" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "donor_applications_created_at_idx" ON "donor_applications" USING btree ("created_at");