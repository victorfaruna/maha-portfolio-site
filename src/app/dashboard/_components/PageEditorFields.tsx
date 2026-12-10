'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { HOME_IMAGE_TYPES, isHomeUrl } from '@/lib/home-content';
import type { PageContentField } from '@/lib/page-editor-state';
import { FormField, inputClass, textareaClass } from './FormField';
import { MediaPicker } from './MediaPicker';
import styles from '../dashboard.module.css';
import editorStyles from './page-editor.module.css';

export type Upload = (file: File) => Promise<{ url?: string; error?: string }>;
type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  area?: boolean;
  optional?: boolean;
  hint?: string;
};

export function TextField({ label, value, onChange, area, optional, hint }: FieldProps) {
  const id = useId();
  return (
    <FormField name={id} label={label} required={!optional} hint={hint} className={area ? editorStyles.fullWidth : undefined}>
      {area ? (
        <textarea id={id} required={!optional} value={value} onChange={event => onChange(event.target.value)} className={textareaClass} rows={4} />
      ) : (
        <input id={id} required={!optional} value={value} onChange={event => onChange(event.target.value)} className={inputClass} />
      )}
    </FormField>
  );
}

export function ImageField({ label, value, onChange, optional, upload }: FieldProps & { upload: Upload }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function choose(file: File) {
    setBusy(true);
    setError('');
    try {
      const result = await upload(file);
      if (result.url) onChange(result.url);
      else setError(result.error ?? 'The image could not be uploaded.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={editorStyles.imageField}>
      <TextField label={`${label} URL`} value={value} onChange={onChange} optional={optional} hint="Use an HTTPS URL or a site path such as /images/photo.jpg." />
      {value === value.trim() && isHomeUrl(value) && (
        <Image src={value} alt="" width={128} height={80} unoptimized className={editorStyles.imagePreview} />
      )}
      <label htmlFor={id}>Upload {label.toLowerCase()} <span>(JPG, PNG, or WebP, up to 2 MB)</span></label>
      <input id={id} type="file" accept={HOME_IMAGE_TYPES.join(',')} disabled={busy} onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file) void choose(file);
      }} />
      {busy && <p role="status">Uploading image…</p>}
      {error && <p role="alert" className={styles.errorNotice}>{error}</p>}
      <MediaPicker label={label} onSelect={onChange} disabled={busy} />
    </div>
  );
}

export function PageFields<S extends Record<string, PageContentField>>({ fields, values, change, upload }: {
  fields: S;
  values: Record<keyof S, string>;
  change: (key: keyof S, value: string) => void;
  upload: Upload;
}) {
  return (Object.keys(fields) as (keyof S & string)[]).map(key => {
    const field = fields[key];
    const props = { label: field.label, value: values[key], onChange: (value: string) => change(key, value), optional: field.optional, hint: field.hint };
    return field.kind === 'image'
      ? <ImageField key={key} {...props} upload={upload} />
      : <TextField key={key} {...props} area={field.kind === 'area'} />;
  });
}

export function EditorSection({ title, children, initiallyOpen = false, anchor }: {
  title: string;
  children: ReactNode;
  initiallyOpen?: boolean;
  anchor?: string;
}) {
  const [defaultOpen] = useState(initiallyOpen);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!anchor) return;

    function openLinkedSection() {
      const details = detailsRef.current;
      if (details && window.location.hash === '#' + anchor) {
        details.open = true;
        details.scrollIntoView({ block: 'start' });
      }
    }

    openLinkedSection();
    window.addEventListener('hashchange', openLinkedSection);
    return () => window.removeEventListener('hashchange', openLinkedSection);
  }, [anchor]);

  return (
    <details ref={detailsRef} className={editorStyles.section} open={defaultOpen || undefined}>
      <summary>{title}</summary>
      <div id={anchor} className={editorStyles.fields}>{children}</div>
    </details>
  );
}

type ListItem = { id: string };
export function replaceItem<T extends ListItem>(items: T[], id: string, values: Partial<T>) {
  return items.map(item => item.id === id ? { ...item, ...values } : item);
}

export function ListControls<T extends ListItem>({ items, index, label, update, disabled, minItems = 0 }: {
  items: T[];
  index: number;
  label: string;
  update: (items: T[]) => void;
  disabled: boolean;
  minItems?: number;
}) {
  function move(delta: number) {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    update(next);
  }

  return (
    <div className={editorStyles.listControls}>
      <button type="button" className={styles.secondaryButton} aria-label={`Move ${label} up`} disabled={disabled || index === 0} onClick={() => move(-1)}>Move up</button>
      <button type="button" className={styles.secondaryButton} aria-label={`Move ${label} down`} disabled={disabled || index === items.length - 1} onClick={() => move(1)}>Move down</button>
      <button type="button" className={styles.deleteButton} aria-label={`Remove ${label}`} disabled={disabled || items.length <= minItems} onClick={() => update(items.filter((_, position) => position !== index))}>Remove</button>
    </div>
  );
}
