import 'server-only';

import { createAdminClient } from '@/lib/supabase/admin';

/** Amount in the newest analysed notice that states one. */
export async function latestNoticeAmountPaise(caseId: string): Promise<number | null> {
  const { data } = await createAdminClient()
    .from('notice_analysis')
    .select('extracted_amount_paise')
    .eq('case_id', caseId)
    .not('extracted_amount_paise', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.extracted_amount_paise ?? null;
}
