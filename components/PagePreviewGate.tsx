'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PagePreviewGate({ slug }: { slug: string }) {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const url = new URL(window.location.href);
    const token = new URLSearchParams(url.hash.slice(1)).get('previewToken');
    if (!token) {
      setError('Open this preview from the Payload admin panel.');
      return;
    }

    url.hash = '';
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`);

    fetch('/api/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, token }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Preview authorization failed. Reopen the preview from Payload.');
        router.refresh();
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Preview authorization failed.');
      });
  }, [router, slug]);

  return <p role={error ? 'alert' : 'status'}>{error || 'Authorizing preview…'}</p>;
}
