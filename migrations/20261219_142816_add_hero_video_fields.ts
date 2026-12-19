import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page_hero_banners" ALTER COLUMN "image_id" DROP NOT NULL;
  ALTER TABLE "pages_blocks_hero_hero_slides" ADD COLUMN "video_u_r_l" varchar;
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "video_u_r_l" varchar;
  ALTER TABLE "_pages_v_blocks_hero_hero_slides" ADD COLUMN "video_u_r_l" varchar;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "video_u_r_l" varchar;
  ALTER TABLE "home_page_hero_banners" ADD COLUMN "video_u_r_l" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page_hero_banners" ALTER COLUMN "image_id" SET NOT NULL;
  ALTER TABLE "pages_blocks_hero_hero_slides" DROP COLUMN "video_u_r_l";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "video_u_r_l";
  ALTER TABLE "_pages_v_blocks_hero_hero_slides" DROP COLUMN "video_u_r_l";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "video_u_r_l";
  ALTER TABLE "home_page_hero_banners" DROP COLUMN "video_u_r_l";`)
}
