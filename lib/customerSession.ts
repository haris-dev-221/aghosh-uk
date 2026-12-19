import { getPayload } from 'payload';
import config from '@payload-config';
import type { Customer, Donor } from '@/payload-types';

export async function getCustomerDonor(request: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (!user || user.collection !== 'customers' || typeof user.id !== 'number') return null;

  const customer: Customer = await payload.findByID({
    collection: 'customers',
    id: user.id,
    depth: 0,
    overrideAccess: true,
  });
  const donorID = typeof customer.donor === 'number' ? customer.donor : customer.donor.id;
  const donor: Donor = await payload.findByID({
    collection: 'donors',
    id: donorID,
    depth: 0,
    overrideAccess: true,
  });

  return { payload, customer, donor };
}
