import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "navigation_header_menu" ADD COLUMN "dropdown_heading" varchar;
  ALTER TABLE "navigation_header_menu" ADD COLUMN "dropdown_description" varchar;
  ALTER TABLE "navigation_header_menu" ADD COLUMN "dropdown_items_heading" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "navigation_header_menu" DROP COLUMN "dropdown_heading";
  ALTER TABLE "navigation_header_menu" DROP COLUMN "dropdown_description";
  ALTER TABLE "navigation_header_menu" DROP COLUMN "dropdown_items_heading";`)
}
