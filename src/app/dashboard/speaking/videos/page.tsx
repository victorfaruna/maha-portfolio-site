import { DashboardPageHeader } from '../../_components/DashboardPageHeader';
import styles from '../../dashboard.module.css';

import { createAnonServerClient } from '@/lib/supabase/server';
import { DashboardTable, type ColumnDef, type RowDef } from '../../_components/DashboardTable';
import { deleteSpeakingItem } from '@/app/actions/speaking';
import { speakingData } from '@/data/speaking';
import type { SpeakingItem } from '@/lib/supabase/types';
import { getSpeakingThumbnail, getSpeakingVideoId } from '@/lib/youtube';

export const dynamic = 'force-dynamic';

async function getVideosData(): Promise<{ items: SpeakingItem[]; isUsingFallback: boolean }> {
  try {
    const supabase = createAnonServerClient();
    const { data } = await supabase
      .from('speaking_items')
      .select('*')
      .eq('section_type', 'video')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      return { items: data as SpeakingItem[], isUsingFallback: false };
    }
  } catch {
    // Fallback if table not yet created
  }

  // Fallback to static static YouTube items
  const fallback = speakingData
    .filter((item) => Boolean(item.videoId))
    .map((item, idx) => ({
      id: `static-${idx}`,
      section_type: 'video' as const,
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

  return { items: fallback, isUsingFallback: true };
}

export default async function WatchAndListenDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const { flash } = await searchParams;
  const { items, isUsingFallback } = await getVideosData();

  const columns: ColumnDef[] = [
    { header: 'Video / Thumbnail', className: 'w-24' },
    { header: 'Title & Outlet', className: 'max-w-xs' },
    { header: 'YouTube Video ID' },
    { header: 'Year' },
  ];

  const rows: RowDef[] = items.map((v) => {
    const source = { link: v.link, videoId: v.video_id, ogImage: v.og_image };
    const videoId = getSpeakingVideoId(source);
    const thumbUrl = getSpeakingThumbnail(source);

    return {
      id: v.id,
      cells: [
        <div key="thumb" className="relative w-16 h-10 rounded overflow-hidden bg-navy-900 border border-gray-200 shrink-0">
          {thumbUrl ? (
            <img src={thumbUrl} alt={v.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
              <span className="text-xs">Video</span>
            </div>
          )}
        </div>,
        <div key="title" className="flex flex-col">
          <span className="font-medium line-clamp-1 text-gray-900">{v.title}</span>
          <span className="text-xs text-[#EC4899] font-semibold uppercase tracking-wider">{v.outlet}</span>
        </div>,
        videoId ? (
          <a
            key="yt"
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline font-sans"
          >
            {videoId}

          </a>
        ) : (
          <span key="yt" className="text-xs text-gray-400 font-sans">No video ID</span>
        ),
        v.year || '—',
      ],
    };
  });

  return (
    <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
      {/* Header */}
      <DashboardPageHeader title="Watch &amp; listen" description="Manage recorded talks, interviews, and video conversations." action={{ href: "/dashboard/speaking/videos/new", label: "Add a video" }} />

      {/* Flash message */}
      {flash && (
        <div role="status" className={styles.notice}>
          {flash === 'created' ? 'Video added successfully.' : 'Video updated successfully.'}
        </div>
      )}

      {isUsingFallback && (
        <div className="mb-6 px-4 py-3 bg-blue-50 border border-blue-200 text-xs text-blue-800">
          Showing your initial video collection. Select &quot;Add a video&quot; to add a new entry.
        </div>
      )}

      {/* Table */}
      <div className={styles.panel}>
        <DashboardTable
          primaryCellIndex={1}
          columns={columns}
          rows={rows}
          editBasePath="/dashboard/speaking/videos"
          onDelete={deleteSpeakingItem}
          emptyMessage="No videos yet. Select 'Add a video' to create your first entry."
        />
      </div>
    </main>
  );
}
