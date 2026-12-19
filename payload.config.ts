import { postgresAdapter } from '@payloadcms/db-postgres';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { Appeals } from './collections/Appeals';
import { ContactMessages } from './collections/ContactMessages';
import { Customers } from './collections/Customers';
import { Donations } from './collections/Donations';
import { Donors } from './collections/Donors';
import { Media } from './collections/Media';
import { Pages } from './collections/Pages';
import { Posts } from './collections/Posts';
import { Resources } from './collections/Resources';
import { Users } from './collections/Users';
import { HomePage } from './globals/HomePage';
import { Navigation } from './globals/Navigation';
import { SiteSettings } from './globals/SiteSettings';
import { resendEmailAdapter } from './lib/resendEmailAdapter';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}.`);
  }
  return value;
}

const siteOrigin = new URL(requiredEnv('NEXT_PUBLIC_SITE_URL')).origin;
const payloadSecret = requiredEnv('PAYLOAD_SECRET');
if (payloadSecret.length < 32) {
  throw new Error('PAYLOAD_SECRET must be at least 32 characters long.');
}

if (process.env.VERCEL === '1' && !blobToken) {
  throw new Error('BLOB_READ_WRITE_TOKEN is required on Vercel to persist Media uploads.');
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: dirname,
    },
    meta: {
      titleSuffix: ' | Aghosh UK Admin',
    },
  },
  collections: [Users, Appeals, Pages, Posts, Media, Resources, Donors, Customers, Donations, ContactMessages],
  globals: [SiteSettings, Navigation, HomePage],
  secret: payloadSecret,
  cors: [siteOrigin],
  csrf: [siteOrigin],
  email: resendEmailAdapter,
  db: postgresAdapter({
    push: process.env.NODE_ENV !== 'production',
    pool: {
      connectionString: requiredEnv('DATABASE_URL'),
    },
  }),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  telemetry: false,
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(blobToken),
      collections: { media: true },
      alwaysInsertFields: true,
      token: blobToken,
    }),
  ],
});
