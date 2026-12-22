import type { GlobalConfig } from 'payload';
import { canManageContent } from '../collections/access';

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home Page',
  admin: {
    group: 'Site management',
    description: 'Configure the homepage hero and banners here. To add or reorder other sections, edit Pages → Home.',
  },
  access: {
    read: () => true,
    update: canManageContent,
  },
  fields: [
    {
      name: 'enableHeroDonationWidget',
      type: 'checkbox',
      label: 'Show donation box in homepage hero',
      defaultValue: false,
    },
    {
      name: 'heroDonationAmounts',
      type: 'array',
      label: 'Homepage hero donation amounts',
      defaultValue: [{ amount: 10 }, { amount: 25 }, { amount: 50 }, { amount: 100 }],
      admin: {
        description: 'Preset amount buttons shown in the homepage hero when the selected appeal allows custom amounts.',
      },
      fields: [
        { name: 'amount', type: 'number', label: 'Amount (£)', min: 1, required: true },
      ],
    },
    {
      name: 'enableHeroSlider',
      type: 'checkbox',
      label: 'Enable hero slider',
      defaultValue: false,
    },
    {
      name: 'heroBanners',
      type: 'array',
      label: 'Hero slider banners',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Small heading' },
        { name: 'title', type: 'text', label: 'Banner title' },
        { name: 'description', type: 'textarea', label: 'Short description' },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Background image / video poster' },
        {
          name: 'videoURL',
          type: 'text',
          label: 'Background video URL (optional)',
          admin: {
            description: 'Paste a public, direct MP4 or WebM URL. This replaces the image; the image is used as its poster.',
          },
        },
        { name: 'sideImage', type: 'upload', relationTo: 'media', label: 'Right-side image' },
        { name: 'sideImageAlt', type: 'text', label: 'Right-side image alternative text' },
        { name: 'link', type: 'text', label: 'Banner link' },
        { name: 'buttonText', type: 'text', label: 'Button text' },
        { name: 'order', type: 'number', label: 'Display order', defaultValue: 0 },
        { name: 'enabled', type: 'checkbox', label: 'Show this banner', defaultValue: true },
      ],
    },
    {
      name: 'impactStats',
      type: 'array',
      label: 'Impact statistics',
      fields: [
        { name: 'number', type: 'text', label: 'Number', required: true },
        { name: 'label', type: 'text', label: 'Label', required: true },
      ],
    },
    {
      name: 'featuredAppeals',
      type: 'relationship',
      relationTo: 'appeals',
      hasMany: true,
      label: 'Featured appeals',
    },
  ],
};
