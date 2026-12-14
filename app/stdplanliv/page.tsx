import type { Metadata } from 'next';
import StundenplanContent from '@/components/StundenplanContent';

export const metadata: Metadata = {
  title: 'Stundenplan M3k',
  description: 'Aktueller Stundenplan Klasse M3k.',
  robots: { index: false, follow: false },
};

export default function StundenplanPage() {
  return <StundenplanContent />;
}
