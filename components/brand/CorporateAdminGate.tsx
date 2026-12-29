'use client';

import { useAuth } from '@/lib/auth';
import { Shell } from '@/components/Shell';
import { AuthCard } from '@/components/AuthCard';
import { Btn, Card } from '@/components/ui';
import { BRAND } from '@/lib/brand';
import { SulavSCorporateDashboard } from '@/components/brand/SulavSCorporateDashboard';

export function CorporateAdminGate() {
  const { session, profile, loading, signOut } = useAuth();

  if (loading) {
    return (
      <Shell site="admin">
        <p className="p-10 text-center text-slate-500">Checking administrator session...</p>
      </Shell>
    );
  }

  if (!session) {
    return (
      <Shell site="admin">
        <AuthCard title="SulavS Corporate Admin · Sign In" allowRegister={false} />
        <p className="mx-auto -mt-4 mb-8 max-w-xl px-4 text-center text-sm text-slate-600">
          Authorized SulavS staff only. Need access?{' '}
          <a className="font-semibold text-[#1B538D] underline" href={`mailto:${BRAND.contact.emails.admin}`}>
            {BRAND.contact.emails.admin}
          </a>
        </p>
      </Shell>
    );
  }

  const isAdmin = String(profile?.role || '').toLowerCase() === 'admin';
  if (!isAdmin) {
    return (
      <Shell site="admin" right={<Btn variant="ghost" onClick={signOut}>Log out</Btn>}>
        <Card className="mx-auto my-16 max-w-md p-8 text-center">
          <h1 className="text-xl font-bold text-[#113358]">Access restricted</h1>
          <p className="mt-2 text-slate-600">
            This Corporate Admin dashboard is restricted to authorized SulavS administrators.
          </p>
          <p className="mt-3 text-sm text-slate-600">
            Contact{' '}
            <a className="font-semibold text-[#1B538D] underline" href={`mailto:${BRAND.contact.emails.admin}`}>
              {BRAND.contact.emails.admin}
            </a>{' '}
            for role access.
          </p>
        </Card>
      </Shell>
    );
  }

  return <SulavSCorporateDashboard onSignOut={signOut} />;
}
