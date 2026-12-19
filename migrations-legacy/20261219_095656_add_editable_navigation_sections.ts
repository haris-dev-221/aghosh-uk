import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "navigation_header_menu_dropdown_sections_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_header_menu_dropdown_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL
  );
  
  ALTER TABLE "navigation_header_menu_dropdown_sections_links" ADD CONSTRAINT "navigation_header_menu_dropdown_sections_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header_menu_dropdown_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_menu_dropdown_sections" ADD CONSTRAINT "navigation_header_menu_dropdown_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header_menu"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "navigation_header_menu_dropdown_sections_links_order_idx" ON "navigation_header_menu_dropdown_sections_links" USING btree ("_order");
  CREATE INDEX "navigation_header_menu_dropdown_sections_links_parent_id_idx" ON "navigation_header_menu_dropdown_sections_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_menu_dropdown_sections_order_idx" ON "navigation_header_menu_dropdown_sections" USING btree ("_order");
  CREATE INDEX "navigation_header_menu_dropdown_sections_parent_id_idx" ON "navigation_header_menu_dropdown_sections" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "navigation_header_menu_dropdown_sections_links" CASCADE;
  DROP TABLE "navigation_header_menu_dropdown_sections" CASCADE;`)
}
