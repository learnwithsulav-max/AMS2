'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { BRAND } from '@/lib/brand';
import { Btn, Card, Field } from '../ui';
import { AuthCallbackMessage, AuthMethods } from '../AuthMethods';
import { PhoneOtpForm } from '../PhoneOtpForm';

export function ExamAccount() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', whatsappOptIn: false, dailyUpdatesOptIn: true });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [authMethod, setAuthMethod] = useState<'password' | 'phone' | 'social'>('password');
  const [forgotMode, setForgotMode] = useState(false);

  async function handleForgotPassword(event: React.FormEvent) {
    event.preventDefault();
    if (!form.email.trim()) return;
    setBusy(true);
    setMessage('');
    setIsError(false);
    const rootSite = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'sulavs.com.np').replace(/^www\./i, '');
    const { error } = await supabase.auth.resetPasswordForEmail(form.email.trim(), {
      redirectTo: `https://www.${rootSite}/reset-password`,
    });
    setBusy(false);
    if (error) {
      setIsError(true);
      setMessage(error.message);
    } else {
      setMessage('Password reset link sent! Check your email inbox.');
    }
  }

  const set = (key: Exclude<keyof typeof form, 'whatsappOptIn' | 'dailyUpdatesOptIn'>) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setIsError(false);

    const callback = new URL('/api/auth/callback', window.location.origin);
    callback.searchParams.set('portal', 'exam');
    callback.searchParams.set('signup', 'true');
    const returnUrl = new URL(window.location.href);
    callback.searchParams.set('next', `${returnUrl.pathname}${returnUrl.search}${returnUrl.hash}`);

    const examMeta = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      portal_type: 'exam_candidate',
      portals: ['exam'],
      whatsapp_opt_in: form.whatsappOptIn,
      daily_updates_opt_in: form.dailyUpdatesOptIn,
    };

    let result;
    try {
      result = mode === 'register'
        ? await supabase.auth.signUp({
            email: form.email.trim(),
            password: form.password,
            options: {
              emailRedirectTo: callback.toString(),
              data: examMeta,
            },
          })
        : await supabase.auth.signInWithPassword({
            email: form.email.trim(),
            password: form.password,
          });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not complete authentication.');
      setIsError(true);
      setBusy(false);
      return;
    }

    const alreadyExists =
      mode === 'register' &&
      ((result.error && /already registered|already exists/i.test(result.error.message)) ||
        (!result.error &&
          result.data?.user &&
          Array.isArray(result.data.user.identities) &&
          result.data.user.identities.length === 0));

    if (alreadyExists) {
      try {
        const res = await fetch('/api/auth/portal-register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            portal: 'exam',
            email: form.email.trim(),
            password: form.password,
            metadata: examMeta,
          }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          setMessage(payload.error || 'Could not register this email for Exam Portal.');
          setIsError(true);
          if (res.status === 409) setMode('login');
          setBusy(false);
          return;
        }
        const signInRes = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });
        setBusy(false);
        if (signInRes.error) {
          setMessage('Exam Portal activated for your email! Please log in.');
          setMode('login');
          return;
        }
        setMessage('Exam Portal activated for your email. Redirecting...');
        setTimeout(() => {
          router.replace('/');
          router.refresh();
        }, 800);
        return;
      } catch {
        setMessage('Could not activate Exam Portal for this email.');
        setIsError(true);
        setBusy(false);
        return;
      }
    }
    setBusy(false);

    if (result.error) {
      setMessage(result.error.message);
      setIsError(true);
      return;
    }

    if (mode === 'register' && !result.data.session) {
      setMessage('Registration received. Verify your email, then log in to complete payment and access the exam.');
      // Auto-switch to login mode after 2 seconds
      setTimeout(() => {
        setMode('login');
        setMessage('');
      }, 2000);
      return;
    }
    
    // Successful login - redirect to exam portal
    setMessage(mode === 'register' ? 'Exam account created.' : 'Signed in. Redirecting...');
    setTimeout(() => {
      router.replace('/');
      router.refresh();
    }, 1000);
  }

  return (
    <Card className="mx-auto max-w-xl p-6 sm:p-8">
      <h1 className="text-2xl font-black text-[#0A4F8A]">
        Learn With Sulav · Exam Portal
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {mode === 'login'
          ? 'Sign in to access your exam passes, mock tests, and certificates.'
          : 'Create a candidate account to practice 50-question timed licensing exams.'}
      </p>

      {/* Top Log in / Register Switch matching Agency Portal */}
      <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => { setMode('login'); setAuthMethod('password'); setMessage(''); }}
          className={`rounded-lg py-2 text-sm font-bold transition cursor-pointer ${
            mode === 'login' ? 'bg-white text-[#0A4F8A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => { setMode('register'); setAuthMethod('password'); setMessage(''); }}
          className={`rounded-lg py-2 text-sm font-bold transition cursor-pointer ${
            mode === 'register' ? 'bg-white text-[#0A4F8A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Register
        </button>
      </div>
      <AuthCallbackMessage />
      {mode === 'login' && (
        <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {([
            ['password', 'Email & Password'],
            ['phone', 'Phone / SMS / WhatsApp'],
            ['social', 'Social / Passkey'],
          ] as const).map(([method, label]) => (
            <button
              key={method}
              type="button"
              onClick={() => {
                setAuthMethod(method);
                setMessage('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                authMethod === method ? 'bg-[#0A4F8A] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {(mode === 'register' || (authMethod === 'password' && !forgotMode)) && <form onSubmit={submit} className="mt-5 grid gap-4">
        {mode === 'register' && (
          <>
            <Field label="Full name" required maxLength={100} value={form.name} onChange={set('name')} />
            <Field label="Mobile / WhatsApp number" required type="tel" maxLength={20} value={form.phone} onChange={set('phone')} />
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.whatsappOptIn}
                onChange={(event) => setForm((current) => ({ ...current, whatsappOptIn: event.target.checked }))}
                className="mt-1"
              />
              <span>I agree to receive exam results and account notifications on WhatsApp. Email will also be used; SMS is only for OTP and payment confirmation.</span>
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.dailyUpdatesOptIn}
                onChange={(event) => setForm((current) => ({ ...current, dailyUpdatesOptIn: event.target.checked }))}
                className="mt-1"
              />
              <span>Receive daily Thought of the Day &amp; Nepal insurance news digest by email (can be turned On/Off anytime in settings).</span>
            </label>
          </>
        )}
        <Field label="Email address" type="email" required value={form.email} onChange={set('email')} />
        <Field label="Password" type="password" required minLength={8} value={form.password} onChange={set('password')} />
        {message && <p role={isError ? 'alert' : 'status'} className={`text-sm ${isError ? 'text-red-700' : 'text-slate-700'}`}>{message}</p>}
        <Btn type="submit" disabled={busy}>{busy ? 'Please wait...' : mode === 'register' ? 'Create candidate account' : 'Log in'}</Btn>
        {mode === 'login' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => { setForgotMode(true); setMessage(''); }}
              className="text-xs font-bold text-[#0A4F8A] underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>
        )}
      </form>}
      {mode === 'login' && authMethod === 'password' && forgotMode && (
        <form onSubmit={handleForgotPassword} className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#0A4F8A]">Reset your password</h2>
            <button type="button" onClick={() => { setForgotMode(false); setMessage(''); }} className="text-xs font-bold text-slate-600 underline cursor-pointer">
              Back to Log in
            </button>
          </div>
          <Field label="Registered Email address" type="email" required value={form.email} onChange={set('email')} />
          {message && <p role={isError ? 'alert' : 'status'} className={`text-sm ${isError ? 'text-red-700' : 'text-emerald-700'}`}>{message}</p>}
          <Btn type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send Password Reset Link'}</Btn>
        </form>
      )}
      {mode === 'login' && authMethod === 'phone' && (
        <div className="mt-5">
          <PhoneOtpForm portal="exam" name={form.name} />
        </div>
      )}
      {mode === 'login' && authMethod === 'social' && (
        <div className="mt-5">
          <AuthMethods portal="exam" />
        </div>
      )}
      <button
        type="button"
        className="mt-4 text-sm font-semibold text-[#0A4F8A] underline"
        onClick={() => {
          setMode(mode === 'register' ? 'login' : 'register');
          setAuthMethod('password');
          setMessage('');
        }}
      >
        {mode === 'register' ? 'Already registered? Log in' : 'Need a candidate account? Register'}
      </button>
      {mode === 'login' && (
        <p className="mt-3 text-xs text-slate-500">
          Need account help? <a className="font-semibold underline" href={`mailto:${BRAND.contact.emails.support}`}>Contact support</a>.
        </p>
      )}
    </Card>
  );
}
