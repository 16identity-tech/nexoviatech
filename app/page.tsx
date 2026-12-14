'use client';
import ShopShell from '@/components/ShopShell';
import HomeFeed from '@/components/feeds/HomeFeed';

export default function Home() {
  return <ShopShell active="home"><HomeFeed /></ShopShell>;
}
