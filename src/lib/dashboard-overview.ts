import 'server-only';
import { requireAdminSession } from '@/lib/admin-session';
import { createServerClient } from '@/lib/supabase/server';
import type { Publication } from '@/lib/supabase/types';

export async function getDashboardOverview() {
  await requireAdminSession();
  let supabase: ReturnType<typeof createServerClient>;
  try {
    supabase = createServerClient();
  } catch {
    return { publications: null, videos: null, press: null, testimonials: null, recentPublications: null };
  }

  async function count(table: string, section?: string): Promise<number | null> {
    try {
      let query = supabase.from(table).select('id', { count: 'exact', head: true });
      if (section) query = query.eq('section_type', section);
      const result = await query.abortSignal(AbortSignal.timeout(8000));
      return result.error ? null : result.count;
    } catch {
      return null;
    }
  }

  async function recent(): Promise<Pick<Publication, 'id' | 'title' | 'category' | 'updated_at'>[] | null> {
    try {
      const result = await supabase.from('publications').select('id,title,category,updated_at')
        .order('updated_at', { ascending: false }).limit(4).abortSignal(AbortSignal.timeout(8000));
      return result.error ? null : result.data;
    } catch {
      return null;
    }
  }

  const [publications, videos, press, testimonials, recentPublications] = await Promise.all([
    count('publications'), count('speaking_items', 'video'),
    count('speaking_items', 'press'), count('testimonials'), recent(),
  ]);

  return { publications, videos, press, testimonials, recentPublications };
}
