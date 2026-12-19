const stats = [
  ['314', 'Ambulances', 'Home-Page-Icons-01-01-scaled.webp'],
  ['73', 'Childcare Protection Centres', 'Home-Page-Icons-01-06-1024x1024.webp'],
  ['28,800', 'Clean Water Project', 'Home-Page-Icons-01-03-1024x1024.webp'],
  ['371,261', 'Ramadan Food Packs', 'Home-Page-Icons-01-04-1024x1024.webp'],
  ['34,113+', 'Orphans Sponsored', 'Home-Page-Icons-01-05-1024x1024.webp'],
  ['1.2M+', 'Young People trained in IT', 'Home-Page-Icons-01-02-1024x1024.webp'],
  ['57', 'Hospitals', 'Home-Page-Icons-01-07-1024x1024.webp'],
  ['39,800', 'Winter Packages', 'Home-Page-Icons-01-08-1024x1024.webp'],
];

export default function StatsBand() {
  return (
    <section className="impact-stats">
      <div className="w">
        <div className="section-heading">
          <span className="eyebrow">From Despair to Dignity</span>
          <h2>Aghosh UK – Alkhidmat<br />Transformative Actions</h2>
          <p>Generous support enables us to deliver life-changing projects and relief throughout the year.</p>
        </div>
        <div className="impact-grid">
          {stats.map(([number, label, image]) => (
            <article className="impact-item" key={label}>
              <img src={`https://alkhidmat.org.uk/wp-content/uploads/2026/07/${image}`} alt="" loading="lazy" />
              <strong>{number}</strong>
              <span>{label}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
