'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { SulavSCorporateDashboard, type AuthenticatedStaffProfile } from '@/components/brand/SulavSCorporateDashboard';
import type { CorporateRoleId } from '@/components/brand/sulavs-rbac';

const VALID_ROLES = new Set<CorporateRoleId>([
  'ceo',
  'ops_manager',
  'bd_manager',
  'sales_exec',
  'accountant',
  'hr_admin',
  'it_admin',
  'support_exec',
  'receptionist',
]);

export function CorporateAdminGate() {
  const router = useRouter();
  const { session, profile, loading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [staffProfile, setStaffProfile] = useState<AuthenticatedStaffProfile | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/admin');
      return;
    }

    let cancelled = false;
    async function verify() {
      const userId = session!.user.id;
      const email = String(session!.user.email || '').toLowerCase();

      const { data: staffRow, error: staffErr } = await supabase
        .from('staff_members')
        .select('*')
        .or(`auth_user_id.eq.${userId},email.eq.${email}`)
        .limit(1)
        .maybeSingle();

      if (cancelled) return;

      if (!staffErr && staffRow) {
        const isActive = staffRow.is_active !== false;
        const hasAccess = staffRow.has_dashboard_access !== false && staffRow.has_login !== false;
        if (!isActive || !hasAccess) {
          await supabase.auth.signOut();
          setError('Unauthorized: Not provisioned for SulavS Admin.');
          setChecking(false);
          return;
        }
        const rawRole = String(staffRow.role_id || '').toLowerCase() as CorporateRoleId;
        const roleId: CorporateRoleId = VALID_ROLES.has(rawRole) ? rawRole : 'ops_manager';
        setStaffProfile({
          fullName: staffRow.name || profile?.name || email,
          email,
          roleId,
          roleLabel: staffRow.role_label || roleId,
          department: staffRow.department || 'Operations',
          avatarUrl: staffRow.avatar_url || null,
        });
        setChecking(false);
        return;
      }

      if (String(profile?.role || '').toLowerCase() === 'admin') {
        const name = profile?.name || profile?.full_name || 'Sulav Sapkota';
        setStaffProfile({
          fullName: name,
          email,
          roleId: 'ceo',
          roleLabel: 'CEO / MD',
          department: 'Executive',
          avatarUrl: profile?.avatar_url || (String(name).toLowerCase().includes('sulav') ? '/sulav-sapkota-photo.jpeg' : null),
        });
        setChecking(false);
        return;
      }

      await supabase.auth.signOut();
      setError('Unauthorized: Not provisioned for SulavS Admin.');
      setChecking(false);
    }

    void verify();
    return () => {
      cancelled = true;
    };
  }, [loading, session, profile, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/admin');
    router.refresh();
  };

  if (loading || checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] text-sm font-semibold text-[#113358]">
        Verifying SulavS Admin session...
      </div>
    );
  }

  if (error || !staffProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-4">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-extrabold text-[#113358]">Access Restricted</h1>
          <p className="mt-2 text-sm text-rose-700">{error || 'Unauthorized: Not provisioned for SulavS Admin.'}</p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-5 rounded-xl bg-[#113358] px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  return <SulavSCorporateDashboard authenticatedUser={staffProfile} onSignOut={handleSignOut} />;
}
