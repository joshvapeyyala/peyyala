CREATE TYPE "public"."delivery" AS ENUM('sending', 'delivered', 'bounced', 'complaint');--> statement-breakpoint
CREATE TYPE "public"."device" AS ENUM('phone', 'tablet', 'desktop');--> statement-breakpoint
CREATE TYPE "public"."folder" AS ENUM('inbox', 'archived', 'spam');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('new', 'replied', 'talks', 'won', 'closed');--> statement-breakpoint
CREATE TYPE "public"."topic" AS ENUM('app', 'fix', 'hiring', 'hi');--> statement-breakpoint
CREATE TYPE "public"."via" AS ENUM('form', 'email');--> statement-breakpoint
CREATE TABLE "attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"message_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"content_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"s3_key" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blocked_senders" (
	"email" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contacts_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"via" "via" NOT NULL,
	"contact_id" uuid NOT NULL,
	"subject" text NOT NULL,
	"topic" "topic",
	"status" "status" DEFAULT 'new' NOT NULL,
	"folder" "folder" DEFAULT 'inbox' NOT NULL,
	"starred" boolean DEFAULT false NOT NULL,
	"unread" boolean DEFAULT true NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"location" text,
	"time_zone" text,
	"source" text,
	"device" text,
	"template" text,
	"page" text,
	"timeline" text,
	"utc_offset" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_message_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conversation_id" uuid NOT NULL,
	"from_me" boolean NOT NULL,
	"via" "via" NOT NULL,
	"body_text" text NOT NULL,
	"quoted_text" text,
	"message_id" text,
	"in_reply_to" text,
	"s3_key" text,
	"delivery" "delivery",
	"delivery_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visits" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"day" date NOT NULL,
	"visitor" text NOT NULL,
	"path" text NOT NULL,
	"source" text,
	"country" text,
	"device" "device" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_message_id_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attachments_message_id_index" ON "attachments" USING btree ("message_id");--> statement-breakpoint
CREATE INDEX "conversations_folder_last_message_at_index" ON "conversations" USING btree ("folder","last_message_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "conversations_contact_id_index" ON "conversations" USING btree ("contact_id");--> statement-breakpoint
CREATE INDEX "messages_conversation_id_created_at_index" ON "messages" USING btree ("conversation_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "messages_message_id_index" ON "messages" USING btree ("message_id") WHERE "messages"."message_id" is not null;--> statement-breakpoint
CREATE INDEX "visits_day_visitor_index" ON "visits" USING btree ("day","visitor");