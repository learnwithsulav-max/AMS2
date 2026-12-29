'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

type Role = 'CUSTOMER' | 'VENDOR' | 'ADMIN';

const roles: { id: Role; label: string; np: string }[] = [
  { id: 'CUSTOMER', label: 'Customer', np: 'ग्राहक' },
  { id: 'VENDOR', label: 'Service pro', np: 'प्राविधिक' },
  { id: 'ADMIN', label: 'Admin', np: 'व्यवस्थापक' },
];

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, '');
  const local = digits.startsWith('977') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
  return /^9\d{9}$/.test(local) ? `+977${local}` : '';
}

export function MarketplaceLogin({ initialRole = 'CUSTOMER', initialError = '', initialAction = 'sign-in' }: {
  initialRole?: Role;
  initialError?: string;
  initialAction?: 'sign-in' | 'register';
}) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole);
  const [action, setAction] = useState<'sign-in' | 'register'>(initialAction);
  const [fullName, setFullName] = useState('');
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpPhone, setOtpPhone] = useState('');
  const [mode, setMode] = useState<'password' | 'otp'>('password');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(initialError === 'profile'
    ? 'Your account profile could not be loaded. Please contact support.'
    : initialError === 'role'
      ? 'This account does not have a marketplace role.'
      : '');
  const [error, setError] = useState(Boolean(initialError));
  const supabase = createClient();

  function showError(text: string) {
    setError(true);
    setMessage(text);
  }

  async function finishSignIn() {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error('Sign-in was not completed. Please try again.');
    const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profileError || !profile) throw new Error('Could not verify the role on your account.');
    const actualRole = String(profile.role || '').toUpperCase();
    if (actualRole !== role) {
      await supabase.auth.signOut();
      throw new Error(actualRole === 'AGENT'
        ? 'This is a Learn With Sulav agent account, not a home-services marketplace account.'
        : 'This account is not registered for the selected marketplace role.');
    }
    router.push(role === 'ADMIN' ? '/admin' : `/${role.toLowerCase()}`);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(false);
    setMessage('');
    try {
      if (action === 'register') {
        if (role === 'ADMIN') throw new Error('Admin accounts are created by SulavS administrators.');
        if (mode !== 'password') throw new Error('Create your account with a password first.');
        const isEmail = identity.includes('@');
        const phone = isEmail ? '' : normalizePhone(identity);
        if (!isEmail && !phone) throw new Error('Enter your email or a valid Nepali mobile number.');
        if (fullName.trim().length < 2) throw new Error('Enter your full name.');
        const { data, error: signUpError } = await supabase.auth.signUp({
          ...(isEmail ? { email: identity.trim().toLowerCase() } : { phone }),
          password,
          options: {
            data: {
              name: fullName.trim(),
              full_name: fullName.trim(),
              ...(phone ? { phone } : {}),
              marketplace_role: role,
            },
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          await finishSignIn();
        } else {
          setMessage(isEmail
            ? 'Account created. Check your email to verify it, then sign in.'
            : 'Account created. Verify your mobile number, then sign in.');
        }
      } else if (mode === 'password') {
        const isEmail = identity.includes('@');
        const phone = isEmail ? '' : normalizePhone(identity);
        if (!isEmail && !phone) throw new Error('Enter your email or a valid Nepali mobile number.');
        const credentials = isEmail
          ? await supabase.auth.signInWithPassword({ email: identity.trim(), password })
          : await supabase.auth.signInWithPassword({ phone, password });
        if (credentials.error) throw credentials.error;
        await finishSignIn();
      } else if (!otpPhone) {
        const phone = normalizePhone(identity);
        if (!phone) throw new Error('Enter a valid Nepali mobile number.');
        const { error: sendError } = await supabase.auth.signInWithOtp({ phone, options: { shouldCreateUser: false } });
        if (sendError) throw sendError;
        setOtpPhone(phone);
        setMessage(`A verification code was requested for ${phone}.`);
      } else {
        if (!/^\d{6}$/.test(otp)) throw new Error('Enter the 6-digit verification code.');
        const { error: verifyError } = await supabase.auth.verifyOtp({ phone: otpPhone, token: otp, type: 'sms' });
        if (verifyError) throw verifyError;
        await finishSignIn();
      }
    } catch (reason) {
      showError(reason instanceof Error ? reason.message : 'Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4 py-10 text-[#113459]">
      <section className="w-full max-w-md rounded-3xl border border-[#113459]/10 bg-white p-6 shadow-xl sm:p-8">
        <Link href="/" className="text-xl font-extrabold">Sulav<span className="text-[#E65124]">S</span></Link>
        <p className="mt-6 text-sm font-bold uppercase tracking-wide text-[#1B538D]">Home maintenance marketplace</p>
        <h1 className="mt-2 text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-2 text-sm text-[#113459]/70">Sign in to book a home service or manage your jobs.</p>
        <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-[#F4F7FA] p-1" role="tablist" aria-label="Account type">
          {roles.map((item) => <button key={item.id} type="button" role="tab" aria-selected={role === item.id} onClick={() => { setRole(item.id); setOtpPhone(''); setMessage(''); setError(false); if (item.id === 'ADMIN') setAction('sign-in'); }} className={`rounded-lg px-2 py-2 text-sm font-bold ${role === item.id ? 'bg-[#1B538D] text-white shadow-sm' : 'text-[#113459]/70'}`}>{item.label}</button>)}
        </div>
        <p className="mt-2 text-right text-xs text-[#113459]/60">{roles.find((item) => item.id === role)?.np}</p>
        <form onSubmit={submit} className="mt-5 grid gap-4">
          {action === 'register' && <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-name">Full name
            <input id="marketplace-name" required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="rounded-xl border border-[#113459]/20 px-3 py-3 font-normal outline-none focus:border-[#1B538D] focus:ring-2 focus:ring-[#1B538D]/20" />
          </label>}
          <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-identity">{mode === 'otp' ? 'Nepali mobile number' : 'Email or mobile number'}
            <input id="marketplace-identity" required autoComplete={mode === 'password' ? 'username' : 'tel'} inputMode="email" type="text" value={identity} onChange={(event) => setIdentity(event.target.value)} className="rounded-xl border border-[#113459]/20 px-3 py-3 font-normal outline-none focus:border-[#1B538D] focus:ring-2 focus:ring-[#1B538D]/20" placeholder={mode === 'otp' ? '98XXXXXXXX' : 'you@example.com or 98XXXXXXXX'} />
          </label>
          {mode === 'password' ? <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-password">Password
            <input id="marketplace-password" required type="password" autoComplete={action === 'register' ? 'new-password' : 'current-password'} minLength={action === 'register' ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} className="rounded-xl border border-[#113459]/20 px-3 py-3 font-normal outline-none focus:border-[#1B538D] focus:ring-2 focus:ring-[#1B538D]/20" />
          </label> : otpPhone ? <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-otp">6-digit verification code
            <input id="marketplace-otp" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} className="rounded-xl border border-[#113459]/20 px-3 py-3 tracking-[.3em] outline-none focus:border-[#1B538D] focus:ring-2 focus:ring-[#1B538D]/20" />
          </label> : null}
          {message && <p role={error ? 'alert' : 'status'} className={`text-sm ${error ? 'text-red-700' : 'text-[#1B538D]'}`}>{message}</p>}
          <button type="submit" disabled={busy} className="rounded-xl bg-[#E65124] px-4 py-3 font-bold text-white disabled:opacity-60">{busy ? 'Please wait…' : action === 'register' ? 'Create account' : mode === 'otp' ? otpPhone ? 'Verify and sign in' : 'Send sign-in code' : 'Sign in'}</button>
        </form>
        {action === 'sign-in' && <button type="button" onClick={() => { setMode(mode === 'password' ? 'otp' : 'password'); setOtpPhone(''); setMessage(''); setError(false); }} className="mt-4 w-full text-sm font-bold text-[#1B538D] underline underline-offset-4">{mode === 'password' ? 'Sign in with a one-time code instead' : 'Use a password instead'}</button>}
        {role !== 'ADMIN' && <button type="button" onClick={() => { setAction(action === 'sign-in' ? 'register' : 'sign-in'); setMode('password'); setOtpPhone(''); setOtp(''); setMessage(''); setError(false); }} className="mt-4 w-full text-sm font-bold text-[#1B538D] underline underline-offset-4">{action === 'sign-in' ? role === 'VENDOR' ? 'Register as a technician' : 'Create a customer account' : 'Already registered? Sign in'}</button>}
        {otpPhone && <button type="button" onClick={() => { setOtpPhone(''); setOtp(''); setMessage(''); }} className="mt-3 w-full text-sm text-[#113459]/70 underline">Change number</button>}
        <p className="mt-6 border-t border-[#113459]/10 pt-4 text-xs leading-5 text-[#113459]/65">Marketplace access is based on your verified profile role. Existing Learn With Sulav agent accounts remain separate.</p>
      </section>
    </main>
  );
}
