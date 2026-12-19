import { DonationConfirmation } from '@/components/DonationConfirmation';

export const metadata = { title: 'Thank you' };
export default async function ThankYou({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: sessionID = '' } = await searchParams;
  return (
    <div className="page">
      <div className="w prose">
        <h1>Thank you</h1>
        <p>Jazakallah khair for supporting Aghosh UK.</p>
        <DonationConfirmation sessionID={sessionID} />
      </div>
    </div>
  );
}
