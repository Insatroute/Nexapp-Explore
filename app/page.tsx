import type { Metadata } from 'next';
import { KbHome } from '@/components/home/kb-home';

export const metadata: Metadata = { title: 'Knowledge Base' };

// The KB home: a dashboard personal to the signed-in reader and their platform.
//
// It is exported once and copied into every platform's bundle (npm run bundles), so
// it names no platform and holds no documentation itself: in the browser it asks the
// KB gateway who is signed in (GET /kb/api/v1/session/) and reads the platform's own
// catalog (/kb/api/catalog). See components/home and docs/platform-integration.md.
export default function Home() {
  return <KbHome />;
}
