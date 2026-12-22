import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "home_page"
    ADD COLUMN "enable_hero_donation_widget" boolean DEFAULT false;

    CREATE TABLE "home_page_hero_donation_amounts" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "amount" numeric
    );

    ALTER TABLE "home_page_hero_donation_amounts"
    ADD CONSTRAINT "home_page_hero_donation_amounts_parent_id_fk"
    FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id")
    ON DELETE no action ON UPDATE no action;

    CREATE INDEX "home_page_hero_donation_amounts_order_idx"
    ON "home_page_hero_donation_amounts" USING btree ("_order");

    CREATE INDEX "home_page_hero_donation_amounts_parent_id_idx"
    ON "home_page_hero_donation_amounts" USING btree ("_parent_id");
  `);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Keep the new CMS values; reversing this migration would delete them.
}
