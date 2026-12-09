'use client';

import { useActionState, useState, type ReactNode } from 'react';
import { uploadHomeImage } from '@/app/actions/home';
import type { PageSaveState } from '@/lib/page-editor-state';
import styles from '../dashboard.module.css';
import type { Upload } from './PageEditorFields';
import editorStyles from './page-editor.module.css';

export function usePageEditor<T>(initial: T, save: (previous: PageSaveState, form: FormData) => Promise<PageSaveState>) {
  const [content, setContent] = useState(initial);
  const [published, setPublished] = useState(() => JSON.stringify(initial));
  const [uploads, setUploads] = useState(0);
  const payload = JSON.stringify(content);
  const [state, action, pending] = useActionState(async (previous: PageSaveState, form: FormData) => {
    try {
      const result = await save(previous, form);
      if (result.saved) setPublished(String(form.get('content')));
      return result;
    } catch {
      return { error: 'The publishing request failed. Your edits are still in the form. Try again.' };
    }
  }, {});

  const upload: Upload = async file => {
    setUploads(count => count + 1);
    try {
      const form = new FormData();
      form.set('image', file);
      return await uploadHomeImage(form);
    } catch {
      return { error: 'The upload request failed. Try again.' };
    } finally {
      setUploads(count => count - 1);
    }
  };

  const form = { payload, dirty: payload !== published, pending, uploading: uploads > 0, state, action };
  return { content, setContent, form, upload };
}

export function PageEditorForm({ form, buttonLabel, success, children }: {
  form: ReturnType<typeof usePageEditor>['form'];
  buttonLabel: string;
  success: string;
  children: ReactNode;
}) {
  return (
    <form action={form.action} className={editorStyles.editor} data-page-editor onInvalidCapture={event => {
      let section = (event.target as HTMLElement).closest('details');
      while (section) {
        section.open = true;
        section = section.parentElement?.closest('details') ?? null;
      }
    }}>
      <input type="hidden" name="content" value={form.payload} />
      <fieldset className={editorStyles.sections} disabled={form.pending}>
        {children}
      </fieldset>
      <div className={editorStyles.publishBar}>
        <div aria-live="polite">
          {form.state.error ? <p role="alert">{form.state.error}</p> : <p>{form.dirty ? 'Unpublished changes' : form.state.saved ? success : 'Changes go live when published.'}</p>}
        </div>
        <button type="submit" className={styles.primaryButton} disabled={form.pending || form.uploading || !form.dirty}>
          {form.pending ? 'Publishing…' : buttonLabel}
        </button>
      </div>
    </form>
  );
}
