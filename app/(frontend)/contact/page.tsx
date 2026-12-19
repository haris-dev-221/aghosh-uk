import ContactForm from '@/components/ContactForm';
import { site } from '@/data/site';
export const metadata = { title: 'Contact' };
export default function Contact() {
  return <div className="page"><div className="w two"><div className="prose"><h1>Contact us</h1>{site.phones.map((p) => <p key={p}>{p}</p>)}{site.addresses.map((a) => <p key={a}>{a}</p>)}</div><ContactForm /></div></div>;
}
