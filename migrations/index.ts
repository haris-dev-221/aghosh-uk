import * as migration_20261219_135748 from './20261219_135748';
import * as migration_20261219_142816_add_hero_video_fields from './20261219_142816_add_hero_video_fields';
import * as migration_20261219_143843_add_navigation_dropdown_fields from './20261219_143843_add_navigation_dropdown_fields';
import * as migration_20261222_161900_add_homepage_hero_donation_widget from './20261222_161900_add_homepage_hero_donation_widget';

export const migrations = [
  {
    up: migration_20261219_135748.up,
    down: migration_20261219_135748.down,
    name: '20261219_135748',
  },
  {
    up: migration_20261219_142816_add_hero_video_fields.up,
    down: migration_20261219_142816_add_hero_video_fields.down,
    name: '20261219_142816_add_hero_video_fields',
  },
  {
    up: migration_20261219_143843_add_navigation_dropdown_fields.up,
    down: migration_20261219_143843_add_navigation_dropdown_fields.down,
    name: '20261219_143843_add_navigation_dropdown_fields'
  },
  {
    up: migration_20261222_161900_add_homepage_hero_donation_widget.up,
    down: migration_20261222_161900_add_homepage_hero_donation_widget.down,
    name: '20261222_161900_add_homepage_hero_donation_widget'
  },
];
