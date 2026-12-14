'use client';
import { useState } from 'react';
import Logo from '../Logo';
import { useAuth } from '@/lib/auth';

export default function SignIn() {
  const { signIn, demo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await signIn(email, password); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not sign in'); }
    finally { setBusy(false); }
  }

  return (
    <div className="signin">
      <form className="signin__card" onSubmit={submit}>
        <Logo height={34} />
        <h1>Nexovia admin</h1>
        {demo && <p className="signin__demo">
          No database connected, so this is demo mode — any email gets you in and changes stay
          in this browser only. Add your Supabase keys to <code>.env.local</code> for the real thing.
        </p>}
        <label>Email
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                 autoComplete="username" placeholder="you@nexovia.co.ke" />
        </label>
        {!demo && (
          <label>Password
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                   autoComplete="current-password" />
          </label>
        )}
        {err && <p className="signin__err">{err}</p>}
        <button className="button button-blue" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
