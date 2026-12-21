CREATE TYPE "public"."essential_level" AS ENUM('launch', 'later');--> statement-breakpoint
CREATE TABLE "essentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"area" text NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"why" text,
	"example" text,
	"level" "essential_level" DEFAULT 'later' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "essentials_name_unique" UNIQUE("name")
);
