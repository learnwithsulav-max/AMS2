'use client';
import { Shell } from '@/components/Shell';
import { Card } from '@/components/ui';
import ExamApp from '@/components/exam/ExamApp';
import { InsuranceUpdatesSection } from '@/components/InsuranceUpdatesSection';
import { useI18n } from '@/lib/i18n';

export default function ExamPortal() {
  const { t } = useI18n();
  return (
    <Shell site="exam">
      <ExamApp />
      <Card className="mx-auto mt-2 mb-6 max-w-5xl border-gold/30 bg-gold/10 px-4 py-3 text-xs text-navy shadow-none">
        {t('exam_disclaimer')}
      </Card>
      <InsuranceUpdatesSection compact className="mx-auto my-8 max-w-5xl px-4" />
    </Shell>
  );
}
