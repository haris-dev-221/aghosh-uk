import { notFound } from 'next/navigation';
import { posts, getPost } from '@/data/posts';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() { return posts.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  return { title: post?.title, description: post?.excerpt };
}

export default async function Post({ params }: Props) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();
  return <div className="page"><div className="w prose"><h1>{p.title}</h1>{p.body.map((t, i) => <p key={i}>{t}</p>)}</div></div>;
}
