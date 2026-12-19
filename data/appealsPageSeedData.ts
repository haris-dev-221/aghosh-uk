import type { Page } from '../payload-types';
import { appeals } from './appeals';

function richText(text: string) {
  return {
    root: {
      type: 'root',
      children: [{
        type: 'paragraph',
        children: [{
          detail: 0,
          format: 0,
          mode: 'normal',
          style: '',
          text,
          type: 'text',
          version: 1,
        }],
        direction: 'ltr' as const,
        format: '' as const,
        indent: 0,
        version: 1,
      }],
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  };
}

const appealFAQs = [
  {
    question: 'What is Aghosh UK?',
    answer: 'Aghosh UK is a registered charity that works to bring hope and positive change to vulnerable communities around the world. Our projects focus on education, healthcare, disaster relief and sustainable development.',
  },
  {
    question: 'How can I make a donation?',
    answer: 'Choose an appeal, select a donation amount and complete your gift through our secure donation process. Available payment options are shown during checkout.',
  },
  {
    question: 'Where do my donations go?',
    answer: 'Your donation supports the appeal you select and helps provide practical assistance to people and communities in need.',
  },
  {
    question: 'Can I choose which appeal my donation supports?',
    answer: 'Yes. Select the appeal you would like to support from the list above before making your donation.',
  },
  {
    question: 'Is my donation Zakat eligible?',
    answer: 'Some appeals accept Zakat. Please check the information on the appeal page or contact Aghosh UK if you need help choosing.',
  },
];

export const appealsPageContent: Page['content'] = [
  {
    blockType: 'appealsHero',
    heading: 'Changing Lives Together\nExplore Our Appeals &\nMake a Difference!',
    body: 'Aghosh UK appeals let your generosity bring hope and change. Your donations provide education, healthcare, disaster relief, and community support. Together, we uplift lives and build a brighter future.',
    buttonText: 'Donate Now',
    buttonLink: '/donate',
  },
  {
    blockType: 'appealsBreadcrumb',
  },
  {
    blockType: 'cardGrid',
    style: 'appeals-list',
    eyebrow: 'Our Emergency Appeals',
    heading: 'Be the Hope Someone Needs',
    description: 'Support a life in need—your donation can bring warmth, education, and dignity to someone’s future.',
    cards: appeals.map((appeal) => ({
      title: appeal.title,
      description: appeal.summary,
      imageURL: appeal.image,
      imageAlt: appeal.imageAlt,
      linkText: 'View More',
      link: `/appeals/${appeal.slug}`,
    })),
  },
  {
    blockType: 'faq',
    style: 'appeals',
    heading: 'Frequently Asked Questions',
    description: 'Answers to common questions about giving to Aghosh UK, where your donation goes and how our appeals help orphans and families in need.',
    questions: appealFAQs.map((item) => ({
      question: item.question,
      answer: richText(item.answer),
    })),
  },
];
