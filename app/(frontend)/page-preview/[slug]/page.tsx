import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import PageBuilder from '@/components/PageBuilder';
import PagePreviewGate from '@/components/PagePreviewGate';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
};

async function getPreviewPage(slug: string) {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    depth: 2,
    draft: true,
    limit: 1,
    overrideAccess: true,
  });

  return docs[0] || null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPreviewPage(slug);
  if (!page) return {};

  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || undefined,
  };
}

export default async function PagePreview({ params }: Props) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  if (!isEnabled) return <PagePreviewGate slug={slug} />;

  const page = await getPreviewPage(slug);
  if (!page) notFound();

  return <PageBuilder content={page.content} />;
}
