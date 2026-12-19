import * as migration_20261217_110127_add_customer_accounts from './20261217_110127_add_customer_accounts';
import * as migration_20261218_145129_add_alternate_header_logo from './20261218_145129_add_alternate_header_logo';
import * as migration_20261219_092103_add_islamic_giving_page from './20261219_092103_add_islamic_giving_page';
import * as migration_20261219_095656_add_editable_navigation_sections from './20261219_095656_add_editable_navigation_sections';

export const migrations = [
  {
    up: migration_20261217_110127_add_customer_accounts.up,
    down: migration_20261217_110127_add_customer_accounts.down,
    name: '20261217_110127_add_customer_accounts',
  },
  {
    up: migration_20261218_145129_add_alternate_header_logo.up,
    down: migration_20261218_145129_add_alternate_header_logo.down,
    name: '20261218_145129_add_alternate_header_logo',
  },
  {
    up: migration_20261219_092103_add_islamic_giving_page.up,
    down: migration_20261219_092103_add_islamic_giving_page.down,
    name: '20261219_092103_add_islamic_giving_page',
  },
  {
    up: migration_20261219_095656_add_editable_navigation_sections.up,
    down: migration_20261219_095656_add_editable_navigation_sections.down,
    name: '20261219_095656_add_editable_navigation_sections'
  },
];
