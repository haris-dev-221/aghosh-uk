import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_blocks_card_grid_style" ADD VALUE 'giving-list' BEFORE 'projects';
  ALTER TYPE "public"."enum__pages_v_blocks_card_grid_style" ADD VALUE 'giving-list' BEFORE 'projects';
  CREATE TABLE "pages_blocks_giving_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"image_u_r_l" varchar,
  	"image_alt" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_giving_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"image_u_r_l" varchar,
  	"image_alt" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_appeals_breadcrumb" ADD COLUMN "current_page" varchar DEFAULT 'Appeals';
  ALTER TABLE "_pages_v_blocks_appeals_breadcrumb" ADD COLUMN "current_page" varchar DEFAULT 'Appeals';
  ALTER TABLE "pages_blocks_giving_hero" ADD CONSTRAINT "pages_blocks_giving_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_giving_hero" ADD CONSTRAINT "pages_blocks_giving_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_giving_hero" ADD CONSTRAINT "_pages_v_blocks_giving_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_giving_hero" ADD CONSTRAINT "_pages_v_blocks_giving_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_giving_hero_order_idx" ON "pages_blocks_giving_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_giving_hero_parent_id_idx" ON "pages_blocks_giving_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_giving_hero_path_idx" ON "pages_blocks_giving_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_giving_hero_image_idx" ON "pages_blocks_giving_hero" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_giving_hero_order_idx" ON "_pages_v_blocks_giving_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_giving_hero_parent_id_idx" ON "_pages_v_blocks_giving_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_giving_hero_path_idx" ON "_pages_v_blocks_giving_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_giving_hero_image_idx" ON "_pages_v_blocks_giving_hero" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_giving_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_giving_hero" CASCADE;
  ALTER TABLE "pages_blocks_card_grid" ALTER COLUMN "style" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_card_grid" ALTER COLUMN "style" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_blocks_card_grid_style";
  CREATE TYPE "public"."enum_pages_blocks_card_grid_style" AS ENUM('standard', 'appeals', 'appeals-list', 'projects', 'stories');
  ALTER TABLE "pages_blocks_card_grid" ALTER COLUMN "style" SET DEFAULT 'standard'::"public"."enum_pages_blocks_card_grid_style";
  ALTER TABLE "pages_blocks_card_grid" ALTER COLUMN "style" SET DATA TYPE "public"."enum_pages_blocks_card_grid_style" USING "style"::"public"."enum_pages_blocks_card_grid_style";
  ALTER TABLE "_pages_v_blocks_card_grid" ALTER COLUMN "style" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_card_grid" ALTER COLUMN "style" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_style";
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_style" AS ENUM('standard', 'appeals', 'appeals-list', 'projects', 'stories');
  ALTER TABLE "_pages_v_blocks_card_grid" ALTER COLUMN "style" SET DEFAULT 'standard'::"public"."enum__pages_v_blocks_card_grid_style";
  ALTER TABLE "_pages_v_blocks_card_grid" ALTER COLUMN "style" SET DATA TYPE "public"."enum__pages_v_blocks_card_grid_style" USING "style"::"public"."enum__pages_v_blocks_card_grid_style";
  ALTER TABLE "pages_blocks_appeals_breadcrumb" DROP COLUMN "current_page";
  ALTER TABLE "_pages_v_blocks_appeals_breadcrumb" DROP COLUMN "current_page";`)
}
