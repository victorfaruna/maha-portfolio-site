import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';

import { createAnonServerClient } from '@/lib/supabase/server';
import { DashboardTable, type ColumnDef, type RowDef } from '../_components/DashboardTable';
import { deletePublication } from '@/app/actions/publications';
import type { Publication } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

async function getData() {
  const supabase = createAnonServerClient();
  const { data } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false });
  return (data ?? []) as Publication[];
}

export default async function PublicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const { flash } = await searchParams;
  const publications = await getData();

  const columns: ColumnDef[] = [
    { header: 'Title', className: 'max-w-xs' },
    { header: 'Category' },
    { header: 'Article Status' },
    { header: 'Year' },
  ];

  const rows: RowDef[] = publications.map((p) => {
    const hasContent = Boolean(p.content && Object.keys(p.content).length > 0);
    return {
      id: p.id,
      cells: [
        <div key="title" className="flex flex-col">
          <span className="font-medium line-clamp-1 text-gray-900">{p.title}</span>
          {p.slug ? (
            <span className="text-[11px] text-gray-400 font-sans">/research/{p.slug}</span>
          ) : (
            <span className="text-[11px] text-amber-600 font-sans">No slug set</span>
          )}
        </div>,
        p.category,
        hasContent ? (
          <span key="status" className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-green-50 text-green-700 border border-green-200 font-medium">

            Article Ready
          </span>
        ) : (
          <span key="status" className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 font-medium">

            No content yet
          </span>
        ),
        p.year,
      ],
    };
  });

  return (
    <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
      {/* Header */}
      <DashboardPageHeader title="Research &amp; publications" description="Manage your policy briefs, academic papers, and articles." action={{ href: "/dashboard/publications/new", label: "New publication" }} />

      {/* Flash message */}
      {flash && (
        <div role="status" className={styles.notice}>
          {flash === 'created' ? 'Publication created successfully.' : 'Publication updated successfully.'}
        </div>
      )}

      {/* Table */}
      <div className={styles.panel}>
        <DashboardTable
          columns={columns}
          rows={rows}
          editBasePath="/dashboard/publications"
          onDelete={deletePublication}
          emptyMessage="No publications yet. Select 'New publication' to create your first entry."
        />
      </div>
    </main>
  );
}
