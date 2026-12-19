import type { GlobalConfig } from 'payload';
import type { Navigation as NavigationDocument } from '../payload-types';
import { canManageContent } from '../collections/access';
import { defaultFooterLinks, defaultHeaderMenu } from '../data/site';

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  admin: { group: 'Site management' },
  access: {
    read: () => true,
    update: canManageContent,
  },
  hooks: {
    afterRead: [({ doc }) => {
      const configuredMenu: NonNullable<NavigationDocument['headerMenu']> = doc.headerMenu ?? defaultHeaderMenu;
      const normalizedHeaderMenu = configuredMenu.map((item) => (
        item.label === 'Our Work' || item.url === '/about'
          ? { ...item, label: 'Our Work', url: '/our-work' }
          : item
      ));
      const footerLinks = doc.footerLinks?.length
        ? doc.footerLinks.map((item: { label?: string | null; url?: string | null }) => (
            item.label === 'Our Work' || item.url === '/about'
              ? { ...item, label: 'Our Work', url: '/our-work' }
              : item
          ))
        : defaultFooterLinks;

      return {
        ...doc,
        headerMenu: normalizedHeaderMenu,
        footerLinks,
      };
    }],
  },
  fields: [
    {
      name: 'headerMenu',
      type: 'array',
      label: 'Header menu',
      defaultValue: defaultHeaderMenu,
      fields: [
        { name: 'label', type: 'text', label: 'Menu label', required: true },
        { name: 'url', type: 'text', label: 'Menu link', required: true },
        { name: 'dropdownHeading', type: 'text', label: 'Dropdown heading' },
        { name: 'dropdownDescription', type: 'textarea', label: 'Dropdown description' },
        { name: 'dropdownItemsHeading', type: 'text', label: 'Main link list heading' },
        {
          name: 'dropdownItems',
          type: 'array',
          label: 'Main dropdown links',
          admin: { description: 'Add links to the first list column in this dropdown.' },
          fields: [
            { name: 'label', type: 'text', label: 'Item label', required: true },
            { name: 'url', type: 'text', label: 'Item link', required: true },
          ],
        },
        {
          name: 'dropdownSections',
          type: 'array',
          label: 'Additional dropdown link lists',
          admin: { description: 'Add as many titled link columns as needed; each list appears beside the main dropdown links.' },
          fields: [
            { name: 'heading', type: 'text', label: 'Section heading', required: true },
            {
              name: 'links',
              type: 'array',
              label: 'Section links',
              fields: [
                { name: 'label', type: 'text', label: 'Link label', required: true },
                { name: 'url', type: 'text', label: 'Link URL', required: true },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'footerLinks',
      type: 'array',
      label: 'Footer links',
      defaultValue: defaultFooterLinks,
      fields: [
        { name: 'label', type: 'text', label: 'Link label', required: true },
        { name: 'url', type: 'text', label: 'Link URL', required: true },
      ],
    },
  ],
};
