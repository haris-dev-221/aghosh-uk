import { notFound } from 'next/navigation';
import DonationWidget from '@/components/DonationWidget';
import { appeals, getAppeal } from '@/data/appeals';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() { return appeals.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const appeal = getAppeal(slug);
  return { title: appeal?.title, description: appeal?.summary };
}

export default async function AppealPage({ params }: Props) {
  const { slug } = await params;
  const a = getAppeal(slug);
  if (!a) notFound();
  return (
    <div className="page"><div className="w two">
      <div className="prose"><h1>{a.title}</h1>{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <DonationWidget defaultAppeal={a.title} presets={a.presets} />
    </div></div>
  );
}
