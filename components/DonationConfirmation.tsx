'use client';

import { useEffect, useState } from 'react';

export function DonationConfirmation({ sessionID }: { sessionID: string }) {
  const [message, setMessage] = useState('Checking your payment…');

  useEffect(() => {
    if (!sessionID) {
      setMessage('Your payment is being checked. If you completed checkout, your donation will appear in your receipt email.');
      return;
    }

    const query = new URLSearchParams({ session_id: sessionID });
    fetch(`/api/donations/confirm?${query.toString()}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'We could not confirm the payment just yet.');
        setMessage(result.status === 'paid'
          ? 'Your donation was successful. A receipt will be sent to your email.'
          : 'Your donation is being processed. We will email you when it is confirmed.');
      })
      .catch(() => {
        setMessage('Your payment is being checked. If you completed checkout, your donation will appear in your receipt email.');
      });
  }, [sessionID]);

  return <p role="status">{message}</p>;
}
