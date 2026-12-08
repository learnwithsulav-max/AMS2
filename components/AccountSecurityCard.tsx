'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Btn, Field } from './ui';

export function AccountSecurityCard({ currentEmail }: { currentEmail?: string | null }) {
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [isErr, setIsErr] = useState(false);

  async function updateEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy('email');
    setMsg('');
    setIsErr(false);
    const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
    setBusy(null);
    if (error) {
      setIsErr(true);
      setMsg(error.message);
    } else {
      setNewEmail('');
      setMsg('Confirmation email sent to your new address. Please verify it to complete the change.');
    }
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setIsErr(true);
      setMsg('Use a password with at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setIsErr(true);
      setMsg('Passwords do not match.');
      return;
    }
    setBusy('password');
    setMsg('');
    setIsErr(false);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(null);
    if (error) {
      setIsErr(true);
      setMsg(error.message);
    } else {
      setNewPassword('');
      setConfirmPassword('');
      setMsg('Password updated successfully.');
    }
  }

  async function updatePhone(e: React.FormEvent) {
    e.preventDefault();
    const digits = newPhone.replace(/\D/g, '');
    const local = digits.startsWith('977') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
    if (!/^9\d{9}$/.test(local)) {
      setIsErr(true);
      setMsg('Enter a valid 10-digit Nepali mobile number (e.g. 9857053594).');
      return;
    }
    setBusy('phone');
    setMsg('');
    setIsErr(false);
    const { error } = await supabase.auth.updateUser({ phone: `+977${local}` });
    setBusy(null);
    if (error) {
      setIsErr(true);
      setMsg(error.message);
    } else {
      setNewPhone('');
      setMsg('Phone update initiated. Verify via OTP if prompted.');
    }
  }

  return (
    <details className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <summary className="cursor-pointer list-none font-bold text-sm text-[#0A4F8A] flex items-center justify-between">
        <span>🔐 Account Security (Change Password, Email &amp; Phone)</span>
        <span className="text-xs text-slate-500">Manage ▾</span>
      </summary>

      <div className="mt-4 grid gap-5 border-t border-slate-200 pt-4">
        {msg && (
          <p className={`text-sm font-medium ${isErr ? 'text-red-600' : 'text-emerald-700'}`} role={isErr ? 'alert' : 'status'}>
            {msg}
          </p>
        )}

        <form onSubmit={updatePassword} className="grid gap-3 sm:grid-cols-2">
          <Field
            label="New Password"
            type="password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e: any) => setNewPassword(e.target.value)}
            placeholder="Min 8 characters"
          />
          <Field
            label="Confirm New Password"
            type="password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e: any) => setConfirmPassword(e.target.value)}
            placeholder="Repeat password"
          />
          <Btn type="submit" variant="ghost" disabled={busy === 'password'} className="sm:col-span-2">
            {busy === 'password' ? 'Updating...' : 'Update Password'}
          </Btn>
        </form>

        <form onSubmit={updateEmail} className="grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field
            label={`Change Email (${currentEmail || 'current'})`}
            type="email"
            required
            value={newEmail}
            onChange={(e: any) => setNewEmail(e.target.value)}
            placeholder="new-email@example.com"
          />
          <Btn type="submit" variant="ghost" disabled={busy === 'email'}>
            {busy === 'email' ? 'Sending...' : 'Change Email'}
          </Btn>
        </form>

        <form onSubmit={updatePhone} className="grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field
            label="Update Mobile Number"
            type="tel"
            required
            value={newPhone}
            onChange={(e: any) => setNewPhone(e.target.value)}
            placeholder="9857053594"
          />
          <Btn type="submit" variant="ghost" disabled={busy === 'phone'}>
            {busy === 'phone' ? 'Updating...' : 'Update Phone'}
          </Btn>
        </form>
      </div>
    </details>
  );
}
