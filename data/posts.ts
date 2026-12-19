export type Post = { slug: string; title: string; date: string; excerpt: string; body: string[] };
export const posts: Post[] = [
  { slug: 'international-volunteers-day', title: 'International Volunteers Day', date: '2026-12-04', excerpt: 'Thanking the volunteers who serve humanity across Britain.',
    body: ['Every year volunteers give their time to events, training and campaigns. Thank you to everyone who stands with Aghosh UK.'] },
  { slug: 'together-for-orphans', title: 'Together for Orphans: Join Aghosh UK and Alkhidmat to support Gaza and Pakistan’s children', date: '2026-11-05', excerpt: 'How your support changes the lives of orphans.',
    body: ['Together with Alkhidmat Foundation Pakistan we support tens of thousands of orphans with care, education and hope.'] },
  { slug: 'giving-and-the-festival-of-lights', title: 'Diwali 2026: What the Festival of Lights teaches us about the universal call to give', date: '2026-10-20', excerpt: 'A reflection on generosity across faiths.',
    body: ['Across faiths, giving to those in need is a shared value. This reflection explores what we can learn from each other.'] },
];
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
