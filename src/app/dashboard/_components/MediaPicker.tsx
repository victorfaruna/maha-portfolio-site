'use client';

import { useId, useRef, useState } from 'react';
import { browseMediaLibrary } from '@/app/actions/media';
import { MediaBrowser } from './MediaBrowser';
import styles from '../dashboard.module.css';
import siteStyles from './site-tools.module.css';

export function MediaPicker({ label, onSelect, disabled }: { label: string; onSelect: (url: string) => void; disabled?: boolean }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [library, setLibrary] = useState<Awaited<ReturnType<typeof browseMediaLibrary>>>();
  const [failed, setFailed] = useState(false);

  async function load() {
    setBusy(true);
    setFailed(false);
    try {
      setLibrary(await browseMediaLibrary());
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  function toggle() {
    setOpen(!open);
    if (!open && !busy) void load();
  }

  return (
    <div className={siteStyles.picker}>
      <button ref={trigger} type="button" className={styles.secondaryButton} aria-label={'Choose ' + label.toLowerCase() + ' from the media library'} aria-expanded={open} aria-controls={id} onClick={toggle} disabled={disabled}>
        {open ? 'Close media library' : 'Choose from media library'}
      </button>
      <div id={id} hidden={!open}>
        {open && (
          <div className={siteStyles.pickerPanel}>
            {busy && <p role="status">Loading images…</p>}
            {failed && <p role="alert" className={styles.errorNotice}>The media library could not be loaded.</p>}
            {failed && <button type="button" className={styles.secondaryButton} onClick={() => void load()}>Try again</button>}
            {!busy && !failed && library && <MediaBrowser {...library} onSelect={url => {
              onSelect(url);
              setOpen(false);
              trigger.current?.focus();
            }} />}
          </div>
        )}
      </div>
    </div>
  );
}
