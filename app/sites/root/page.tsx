import { LandingClient } from '@/components/LandingClient';
import { QUESTIONS } from '@/lib/questions';
import { ALL_INSURANCE_ENTITIES } from '@/lib/nepali-companies';
import { admin } from '@/lib/supabase-admin';

export const revalidate = 3600;

async function getRealStats() {
  let activeAgents: number | null = null;
  let examAttempts: number | null = null;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('placeholder')
  ) {
    try {
      const [{ count: agentCount, error: agentErr }, { count: attemptCount, error: attemptErr }] =
        await Promise.all([
          admin
            .from('agency_subscriptions')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'active'),
          admin.from('exam_attempts').select('id', { count: 'exact', head: true }),
        ]);

      if (!agentErr && typeof agentCount === 'number' && agentCount > 0) {
        activeAgents = agentCount;
      }
      if (!attemptErr && typeof attemptCount === 'number' && attemptCount > 0) {
        examAttempts = attemptCount;
      }
    } catch {
      // Leave null when DB is unreachable; UI hides unavailable stats rather than faking them.
    }
  }

  return {
    activeAgents,
    examAttempts,
    questionCount: QUESTIONS.length,
  };
}

export default async function HomePage() {
  const stats = await getRealStats();
  const demoQuestions = QUESTIONS.slice(0, 5).map((q) => ({
    id: q.id,
    q: q.q,
    options: q.options,
    ans: q.ans,
  }));

  return (
    <LandingClient
      insurerCount={ALL_INSURANCE_ENTITIES.length}
      stats={stats}
      demoQuestions={demoQuestions}
    />
  );
}
