import Link from 'next/link';
import type { Post } from '@/data/posts';
export default function BlogCard({ p }: { p: Post }) {
  return <article className="post"><time>{new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time><h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3></article>;
}
