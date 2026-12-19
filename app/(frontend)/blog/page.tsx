import BlogCard from '@/components/BlogCard';
import { posts } from '@/data/posts';
export const metadata = { title: 'Blog' };
export default function Blog() { return <div className="page"><div className="w"><h1>Blog</h1><div className="grid">{posts.map((p) => <BlogCard key={p.slug} p={p} />)}</div></div></div>; }
