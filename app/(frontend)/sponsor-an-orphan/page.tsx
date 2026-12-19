import DonationWidget from '@/components/DonationWidget';
export const metadata = { title: 'Sponsor an Orphan' };
export default function Sponsor() {
  return <div className="page"><div className="w two"><div className="prose"><h1>Sponsor an orphan</h1><p>Your monthly gift provides food, shelter, education, healthcare and emotional support for a child through the Orphans with Family Programme or at Aghosh Homes.</p><p>Choose Orphan Care Pakistan or Orphan Care Gaza and select Monthly.</p></div><DonationWidget defaultAppeal="Orphan Care Pakistan" presets={[30, 42, 60, 360]} title="Sponsor today" /></div></div>;
}
