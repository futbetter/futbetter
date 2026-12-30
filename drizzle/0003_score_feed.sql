CREATE TABLE "feed_links" (
	"kind" text NOT NULL,
	"external_id" text NOT NULL,
	"local_id" text NOT NULL,
	CONSTRAINT "feed_links_kind_external_id_pk" PRIMARY KEY("kind","external_id")
);
--> statement-breakpoint
CREATE TABLE "feed_matches" (
	"external_id" text PRIMARY KEY NOT NULL,
	"match_id" text NOT NULL,
	"minute" text,
	"details_at" timestamp with time zone,
	CONSTRAINT "feed_matches_match_id_unique" UNIQUE("match_id")
);
--> statement-breakpoint
CREATE TABLE "feed_state" (
	"key" text PRIMARY KEY NOT NULL,
	"ran_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "feed_matches" ADD CONSTRAINT "feed_matches_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;