'use client';
import { AuthProvider } from '@/lib/auth';
import Admin from '@/components/admin/Admin';

export default function AdminPage() {
  return <AuthProvider><Admin /></AuthProvider>;
}
