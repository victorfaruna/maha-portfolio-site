import { DashboardPageHeader } from '../../_components/DashboardPageHeader';
import styles from '../../dashboard.module.css';
import { Suspense } from 'react';

import { createServerClient } from '@/lib/supabase/server';
import { DashboardTable, type ColumnDef, type RowDef } from '../../_components/DashboardTable';
import { deleteSpeakingItem } from '@/app/actions/speaking';
import { speakingData, type MediaCategory } from '@/data/speaking';
import type { SpeakingItem } from '@/lib/supabase/types';
import { getSpeakingThumbnail } from '@/lib/youtube';

export const dynamic = 'force-dynamic';

async function getPressData(): Promise<{ items: SpeakingItem[]; isUsingFallback: boolean; storageUnavailable?: boolean }> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('speaking_items')
      .select('*')
      .eq('section_type', 'press')
      .order('created_at', { ascending: false })
      .abortSignal(AbortSignal.timeout(8000));

    if (error) {
      console.error('[dashboard/speaking/press] Failed to load archive:', error.message);
      return { items: getInitialPressItems(), isUsingFallback: true, storageUnavailable: true };
    }

    if (data && data.length > 0) {
      return { items: data as SpeakingItem[], isUsingFallback: false };
    }
  } catch (error) {
    console.error('[dashboard/speaking/press] Archive storage unavailable:', error instanceof Error ? error.message : 'Unknown error');
    return { items: getInitialPressItems(), isUsingFallback: true, storageUnavailable: true };
  }

  return { items: getInitialPressItems(), isUsingFallback: true };
}

function getInitialPressItems(): SpeakingItem[] {
  return speakingData.map((item, idx) => ({
    id: `static-press-${idx}`,
    section_type: 'press' as const,
    category: item.category,
    title: item.title,
    outlet: item.outlet,
    description: item.description || null,
    link: item.link,
    video_id: item.videoId || null,
    og_image: item.ogImage || null,
    is_rtl: item.isRTL || false,
    year: item.year || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

function getCategoryBadge(cat: MediaCategory) {
  switch (cat) {
    case 'Keynote & Talk':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-purple-50 text-purple-700 border border-purple-200 font-semibold rounded-full">

          KEYNOTES &amp; TALKS
        </span>
      );
    case 'Press Feature':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-pink-50 text-pink-700 border border-pink-200 font-semibold rounded-full">

          PRESS FEATURES
        </span>
      );
    case 'Podcast & Broadcast':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 font-semibold rounded-full">

          PODCASTS &amp; BROADCASTS
        </span>
      );
    case 'Arabic Media':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold rounded-full">

          ARABIC MEDIA
        </span>
      );
  }
}

async function PressArchiveContent({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const { flash } = await searchParams;
  const { items, isUsingFallback, storageUnavailable } = await getPressData();

  const columns: ColumnDef[] = [
    { header: 'Image / Media', className: 'w-20' },
    { header: 'Title & Outlet', className: 'max-w-xs' },
    { header: 'Category' },
    { header: 'Language' },
    { header: 'Year' },
  ];

  const rows: RowDef[] = items.map((p) => {
    const thumbnail = getSpeakingThumbnail({ link: p.link, videoId: p.video_id, ogImage: p.og_image });
    return {
      id: p.id,
      cells: [
        <div key="img" className="relative w-14 h-10 rounded overflow-hidden bg-slate-900 border border-gray-200 shrink-0">
          {thumbnail ? (
            <img src={thumbnail} alt={p.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white/50 text-[9px] font-sans text-center p-1 leading-tight">
              {p.outlet}
            </div>
          )}
        </div>,
        <div key="title" className="flex flex-col">
          <span className="font-medium line-clamp-1 text-gray-900" dir={p.is_rtl ? 'rtl' : 'ltr'}>
            {p.title}
          </span>
          <span className="text-xs text-[#EC4899] font-semibold uppercase tracking-wider">{p.outlet}</span>
        </div>,
        getCategoryBadge(p.category),
        p.is_rtl ? (
          <span key="rtl" className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded">
            RTL (Arabic)
          </span>
        ) : (
          <span key="rtl" className="text-xs text-gray-400">English</span>
        ),
        p.year || '—',
      ],
    };
  });

  return (
    <>
      {/* Flash message */}
      {flash && (
        <div role="status" className={styles.notice}>
          {flash === 'created' ? 'Press feature added successfully.' : 'Press feature updated successfully.'}
        </div>
      )}

      {storageUnavailable ? (
        <div role="alert" className="mb-6 px-4 py-3 bg-amber-50 border border-amber-200 text-sm text-amber-900">
          Archive storage is currently unavailable. Your existing media features are shown below. Saving changes will be available once the database connection is restored.
        </div>
      ) : isUsingFallback && (
        <div className="mb-6 px-4 py-3 bg-blue-50 border border-blue-200 text-xs text-blue-800">
          Showing your initial media collection. Select &quot;Add a press feature&quot; to add a new entry.
        </div>
      )}

      {/* Table */}
      <div className={styles.panel}>
        <DashboardTable
          primaryCellIndex={1}
          columns={columns}
          rows={rows}
          editBasePath="/dashboard/speaking/press"
          onDelete={deleteSpeakingItem}
          emptyMessage="No press features yet. Select 'Add a press feature' to create your first entry."
        />
      </div>
    </>
  );
}

export default function PressArchiveDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  return (
    <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
      <DashboardPageHeader title="Press &amp; media archive" description="Organize media features, keynotes, podcasts, and Arabic coverage." action={{ href: "/dashboard/speaking/press/new", label: "Add a press feature" }} />

      <Suspense fallback={<p role="status" className="border border-gray-100 bg-white px-6 py-10 text-sm text-gray-500">Loading media archive…</p>}>
        <PressArchiveContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
