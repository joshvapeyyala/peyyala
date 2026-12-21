CREATE TABLE "learn_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"question" text NOT NULL,
	"answer" text,
	"knew" boolean,
	"answered_on" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "learn_categories" ALTER COLUMN "shelf" SET DEFAULT 'General';--> statement-breakpoint
ALTER TABLE "learn_questions" ADD CONSTRAINT "learn_questions_topic_id_learn_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."learn_topics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "learn_questions_topic_id_index" ON "learn_questions" USING btree ("topic_id");