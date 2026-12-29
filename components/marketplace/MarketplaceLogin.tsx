'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { MarketplaceBrand } from './MarketplaceBrand';

type Role = 'CUSTOMER' | 'VENDOR' | 'ADMIN';

const roles: { id: Role; label: string; np: string }[] = [
  { id: 'CUSTOMER', label: 'Customer', np: 'ग्राहक' },
  { id: 'VENDOR', label: 'Service pro', np: 'प्राविधिक' },
];

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, '');
  const local = digits.startsWith('977') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
  return /^9\d{9}$/.test(local) ? `+977${local}` : '';
}

export function MarketplaceLogin({ initialRole = 'CUSTOMER', initialError = '', initialAction = 'sign-in', adminPortal = false }: {
  initialRole?: Role;
  initialError?: string;
  initialAction?: 'sign-in' | 'register';
  adminPortal?: boolean;
}) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(adminPortal ? 'ADMIN' : initialRole);
  const [action, setAction] = useState<'sign-in' | 'register'>(adminPortal ? 'sign-in' : initialAction);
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
      ? adminPortal ? 'This account does not have administrator access.' : 'This account does not have a marketplace role.'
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
    <main className="flex min-h-screen items-center justify-center bg-[#EEF3FA] px-4 py-10 text-[#0F2547]">
      <section className="w-full max-w-md rounded-3xl border border-[#0F2547]/10 bg-white p-6 shadow-xl sm:p-8">
        <Link href="/" aria-label="SulavS home" className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5AA8] focus-visible:ring-offset-2">
          <MarketplaceBrand />
        </Link>
        <p className="mt-6 text-sm font-bold uppercase tracking-wide text-[#1E5AA8]">{adminPortal ? 'SulavS administration' : 'Home maintenance marketplace'}</p>
        <h1 className="mt-2 text-3xl font-extrabold">{adminPortal ? 'Admin portal' : 'Welcome back'}</h1>
        <p className="mt-2 text-sm text-[#0F2547]/70">{adminPortal ? 'Sign in with the email or mobile number and password for your authorized administrator account.' : 'Sign in to book a home service or manage your jobs.'}</p>
        {!adminPortal && <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#EEF3FA] p-1" role="tablist" aria-label="Account type">
          {roles.map((item) => <button key={item.id} type="button" role="tab" aria-selected={role === item.id} onClick={() => { setRole(item.id); setOtpPhone(''); setMessage(''); setError(false); }} className={`rounded-lg px-2 py-2 text-sm font-bold ${role === item.id ? 'bg-[#1E5AA8] text-white shadow-sm' : 'text-[#0F2547]/70'}`}>{item.label}</button>)}
        </div>}
        {!adminPortal && <p className="mt-2 text-right text-xs text-[#0F2547]/60">{roles.find((item) => item.id === role)?.np}</p>}
        <form onSubmit={submit} className="mt-5 grid gap-4">
          {action === 'register' && <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-name">Full name
            <input id="marketplace-name" required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="rounded-xl border border-[#0F2547]/20 px-3 py-3 font-normal outline-none focus:border-[#1E5AA8] focus:ring-2 focus:ring-[#1E5AA8]/20" />
          </label>}
          <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-identity">{mode === 'otp' ? 'Nepali mobile number' : 'Email or mobile number'}
            <input id="marketplace-identity" required autoComplete={mode === 'password' ? 'username' : 'tel'} inputMode="email" type="text" value={identity} onChange={(event) => setIdentity(event.target.value)} className="rounded-xl border border-[#0F2547]/20 px-3 py-3 font-normal outline-none focus:border-[#1E5AA8] focus:ring-2 focus:ring-[#1E5AA8]/20" placeholder={adminPortal ? 'Authorized email or mobile number' : mode === 'otp' ? '98XXXXXXXX' : 'you@example.com or 98XXXXXXXX'} />
          </label>
          {mode === 'password' ? <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-password">Password
            <input id="marketplace-password" required type="password" autoComplete={action === 'register' ? 'new-password' : 'current-password'} minLength={action === 'register' ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} className="rounded-xl border border-[#0F2547]/20 px-3 py-3 font-normal outline-none focus:border-[#1E5AA8] focus:ring-2 focus:ring-[#1E5AA8]/20" />
          </label> : otpPhone ? <label className="grid gap-1.5 text-sm font-bold" htmlFor="marketplace-otp">6-digit verification code
            <input id="marketplace-otp" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} className="rounded-xl border border-[#0F2547]/20 px-3 py-3 tracking-[.3em] outline-none focus:border-[#1E5AA8] focus:ring-2 focus:ring-[#1E5AA8]/20" />
          </label> : null}
          {message && <p role={error ? 'alert' : 'status'} className={`text-sm ${error ? 'text-red-700' : 'text-[#1E5AA8]'}`}>{message}</p>}
          <button type="submit" disabled={busy} className="rounded-xl bg-[#B23612] px-4 py-3 font-bold text-white hover:bg-[#962F11] disabled:opacity-60">{busy ? 'Please wait…' : action === 'register' ? 'Create account' : mode === 'otp' ? otpPhone ? 'Verify and sign in' : 'Send sign-in code' : 'Sign in'}</button>
        </form>
        {action === 'sign-in' && !adminPortal && <button type="button" onClick={() => { setMode(mode === 'password' ? 'otp' : 'password'); setOtpPhone(''); setMessage(''); setError(false); }} className="mt-4 w-full text-sm font-bold text-[#1E5AA8] underline underline-offset-4">{mode === 'password' ? 'Sign in with a one-time code instead' : 'Use a password instead'}</button>}
        {role !== 'ADMIN' && <button type="button" onClick={() => { setAction(action === 'sign-in' ? 'register' : 'sign-in'); setMode('password'); setOtpPhone(''); setOtp(''); setMessage(''); setError(false); }} className="mt-4 w-full text-sm font-bold text-[#1E5AA8] underline underline-offset-4">{action === 'sign-in' ? role === 'VENDOR' ? 'Register as a technician' : 'Create a customer account' : 'Already registered? Sign in'}</button>}
        {otpPhone && <button type="button" onClick={() => { setOtpPhone(''); setOtp(''); setMessage(''); }} className="mt-3 w-full text-sm text-[#0F2547]/70 underline">Change number</button>}
        {adminPortal
          ? <p className="mt-6 border-t border-[#0F2547]/10 pt-4 text-xs leading-5 text-[#0F2547]/65">Use only an administrator account provisioned for SulavS. There is no self-registration here. If you need an account or have forgotten your password, contact the SulavS account owner for access or recovery instructions.</p>
          : <p className="mt-6 border-t border-[#0F2547]/10 pt-4 text-xs leading-5 text-[#0F2547]/65">Marketplace access is based on your verified profile role. Existing Learn With Sulav agent accounts remain separate.</p>}
        {!adminPortal && <Link href="/admin/login" className="mt-4 block text-center text-xs font-bold text-[#1E5AA8] underline underline-offset-4">Admin portal</Link>}
      </section>
    </main>
  );
}
