import type { Metadata } from 'next';
import Storefront from '@/components/Storefront';

export const metadata: Metadata = {
  title: 'About | Nexovia Technologies',
  description: 'Technology within reach — who Nexovia is and how we work.',
};

export default function AboutPage() { return <Storefront />; }
