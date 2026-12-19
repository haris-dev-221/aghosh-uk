import Link from 'next/link';
import type { Appeal } from '@/data/appeals';
export default function AppealCard({ a }: { a: Appeal }) {
  return (
    <article className="appeals-list-card">
      <div className="appeals-list-copy">
        <h2>{a.title}</h2>
        <p>{a.summary}</p>
        <Link className="btn" href={`/appeals/${a.slug}`}>View More</Link>
      </div>
      <img src={a.image} alt={a.imageAlt} loading="lazy" />
    </article>
  );
}
