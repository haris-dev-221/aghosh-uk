import Link from 'next/link';

export const metadata = { title: 'Donation not completed' };

export default function DonationCancelled() {
  return (
    <div className="page">
      <div className="w prose">
        <h1>Donation not completed</h1>
        <p>Your payment was not completed, and you have not been charged. You can try again whenever you are ready.</p>
        <Link className="btn" href="/donate">Return to donations</Link>
      </div>
    </div>
  );
}
