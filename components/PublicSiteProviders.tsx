'use client';

import type { ReactNode } from 'react';
import DonationBasketProvider from '@/components/DonationBasket';

export default function PublicSiteProviders({ children }: { children: ReactNode }) {
  return <DonationBasketProvider>{children}</DonationBasketProvider>;
}
