import Link from 'next/link';
import { DeleteButton } from './DeleteButton';
import styles from '../dashboard.module.css';

export type ColumnDef = { header: string; className?: string };
export type RowDef = { id: string; cells: React.ReactNode[] };

type Props = {
  columns: ColumnDef[];
  rows: RowDef[];
  editBasePath: string;
  onDelete: (id: string) => Promise<{ error?: string } | void>;
  emptyMessage?: string;
  primaryCellIndex?: number;
};

export function DashboardTable({ columns, rows, editBasePath, onDelete, emptyMessage = 'No entries yet.', primaryCellIndex = 0 }: Props) {
  const actions = (row: RowDef) => (
    <div className={styles.rowActions}>
      <Link href={`${editBasePath}/${row.id}/edit`} className={styles.editButton}>Edit</Link>
      <DeleteButton id={row.id} onDelete={onDelete} />
    </div>
  );

  return (
    <div className={styles.tableBlock}>
      <div className={styles.panelHeader}><h2>{rows.length} {rows.length === 1 ? 'entry' : 'entries'}</h2><span className={styles.panelMeta}>Content library</span></div>
      {rows.length === 0 ? <p className={styles.emptyState}>{emptyMessage}</p> : <>
        <div className={styles.tableDesktop}>
          <table className={styles.table}>
            <caption className="sr-only">Content entries and editing actions</caption>
            <thead><tr>{columns.map((column, index) => <th scope="col" key={index} className={column.className}>{column.header}</th>)}<th scope="col">Actions</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>{row.cells.map((cell, index) => <td key={index} className={columns[index]?.className}>{cell}</td>)}<td>{actions(row)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className={styles.tableMobile}>
          {rows.map((row) => <article key={row.id} className={styles.mobileRow}>
            <div className={styles.mobileRowTitle}>{row.cells[primaryCellIndex]}</div>
            <dl>{row.cells.map((cell, index) => index === primaryCellIndex ? null : <div key={index}><dt>{columns[index]?.header}</dt><dd>{cell}</dd></div>)}</dl>
            {actions(row)}
          </article>)}
        </div>
      </>}
    </div>
  );
}
