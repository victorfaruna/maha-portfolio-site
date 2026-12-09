'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { inputClass } from './FormField';
import type { MediaImage } from '@/lib/media';
import styles from '../dashboard.module.css';
import siteStyles from './site-tools.module.css';

const pageSize = 24;

export function MediaBrowser({ images, incomplete, onSelect }: {
  images: MediaImage[];
  incomplete: boolean;
  onSelect?: (url: string) => void;
}) {
  const searchId = useId();
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(pageSize);
  const [copy, setCopy] = useState<{ url: string; copied: boolean }>();
  const term = search.trim().toLowerCase();
  const matches = images.filter(({ name, source }) => (name + ' ' + source).toLowerCase().includes(term));

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopy({ url, copied: true });
    } catch {
      setCopy({ url, copied: false });
    }
  }

  return (
    <div className={siteStyles.browser}>
      {incomplete && <p role="status" className={styles.notice}>Some image collections could not be loaded. Try again shortly.</p>}
      {images.length > 0 && (
        <div className={siteStyles.search}>
          <label htmlFor={searchId}>Search images</label>
          <input
            id={searchId}
            className={inputClass}
            type="search"
            value={search}
            onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }}
            onChange={event => {
              setSearch(event.currentTarget.value);
              setVisible(pageSize);
            }}
          />
        </div>
      )}
      {!matches.length && <p className={siteStyles.empty}>{term ? 'No matching images.' : incomplete ? 'No images could be displayed.' : 'No images have been uploaded yet.'}</p>}
      <ul className={siteStyles.imageGrid}>
        {matches.slice(0, visible).map(image => (
          <li key={image.url} className={siteStyles.imageCard}>
            <Image src={image.url} alt="" width={320} height={200} unoptimized />
            <div className={siteStyles.imageDetails}>
              <p title={image.name}>{image.name}</p>
              <small>{image.source}</small>
              <button
                type="button"
                className={styles.secondaryButton}
                aria-label={(onSelect ? 'Use image ' : 'Copy URL for ') + image.name}
                onClick={() => onSelect ? onSelect(image.url) : void copyUrl(image.url)}
              >
                {onSelect ? 'Use image' : copy?.url === image.url && copy.copied ? 'Copied' : 'Copy URL'}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {copy?.copied && <p className={siteStyles.visuallyHidden} role="status">Image URL copied.</p>}
      {copy && !copy.copied && (
        <label className={siteStyles.search}>
          Copy this image URL
          <input className={inputClass} readOnly value={copy.url} onFocus={event => event.currentTarget.select()} />
        </label>
      )}
      {matches.length > visible && <button type="button" className={styles.secondaryButton} onClick={() => setVisible(visible + pageSize)}>Show more images</button>}
    </div>
  );
}
