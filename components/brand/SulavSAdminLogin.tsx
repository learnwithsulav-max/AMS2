'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export function SulavSAdminLogin() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const email = identifier.trim().toLowerCase();
      if (!email.includes('@')) {
        setError('Please enter your provisioned corporate email address.');
        return;
      }

      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authErr || !authData.user) {
        setError(authErr?.message || 'Invalid email or password.');
        return;
      }

      // 1. Check staff_members table first (auth_user_id or email)
      let authorized = false;
      const { data: staffRow, error: staffErr } = await supabase
        .from('staff_members')
        .select('*')
        .or(`auth_user_id.eq.${authData.user.id},email.eq.${email}`)
        .limit(1)
        .maybeSingle();

      if (!staffErr && staffRow) {
        const isActive = staffRow.is_active !== false;
        const hasAccess = staffRow.has_dashboard_access !== false && staffRow.has_login !== false;
        if (!isActive || !hasAccess) {
          await supabase.auth.signOut();
          setError('Unauthorized: Not provisioned for SulavS Admin.');
          return;
        }
        authorized = true;
      } else {
        // 2. Fallback to profiles.role === 'admin' (when staff_members migration isn't populated yet)
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (String(prof?.role || '').toLowerCase() === 'admin') {
          authorized = true;
        }
      }

      if (!authorized) {
        await supabase.auth.signOut();
        setError('Unauthorized: Not provisioned for SulavS Admin.');
        return;
      }

      router.replace('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Could not complete sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sulavs-logo.png"
            alt="SulavS Logo"
            className="h-14 w-14 rounded-2xl object-contain"
          />
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#113358]">
            Sulav<span className="text-[#E85022]">S</span> Corporate Admin
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500">
            सबै सेवा, एउटै भरपर्दो साथी · Authorized Staff Sign In
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold text-[#113358]">
              Corporate Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@sulavs.com.np"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3.5 py-2.5 text-sm text-[#113358] focus:border-[#215387] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold text-[#113358]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3.5 py-2.5 text-sm text-[#113358] focus:border-[#215387] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] w-full rounded-xl bg-[#E85022] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#cf4218] disabled:opacity-60"
          >
            {busy ? 'Signing in...' : 'Sign In to Admin Dashboard →'}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-slate-500">
          Direct access to <code>/admin/dashboard</code> is protected by Supabase Auth &amp; RBAC.
        </p>
      </div>
    </div>
  );
}
