'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../dashboard.module.css';

export function DeleteButton({ id, onDelete }: {
  id: string;
  onDelete: (id: string) => Promise<{ error?: string } | void>;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const router = useRouter();

  return (
    <div>
      <button type="button" disabled={pending} className={styles.deleteButton} onClick={() => {
        if (!window.confirm('Delete this entry? This cannot be undone.')) return;
        setError('');
        startTransition(async () => {
          try {
            const result = await onDelete(id);
            if (result?.error) setError(result.error);
            else router.refresh();
          } catch { setError('Could not delete this entry. Please try again.'); }
        });
      }}>{pending ? 'Deleting...' : 'Delete'}</button>
      {error && <p role="alert" className="mt-2 max-w-48 text-xs text-red-700">{error}</p>}
    </div>
  );
}
