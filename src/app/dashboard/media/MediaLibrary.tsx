'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadHomeImage } from '@/app/actions/home';
import { HOME_IMAGE_TYPES } from '@/lib/home-content';
import type { MediaImage } from '@/lib/media';
import { MediaBrowser } from '../_components/MediaBrowser';
import styles from '../dashboard.module.css';
import siteStyles from '../_components/site-tools.module.css';

export function MediaLibrary({ library }: { library: { images: MediaImage[]; incomplete: boolean } | null }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [uploads, setUploads] = useState<MediaImage[]>([]);
  const saved = library?.images ?? [];
  const images = [...uploads.filter(upload => !saved.some(image => image.url === upload.url)), ...saved];

  async function upload(file: File) {
    setUploading(true);
    setNotice(undefined);
    const form = new FormData();
    form.set('image', file);
    try {
      const result = await uploadHomeImage(form);
      if (result.url) {
        const image = { url: result.url, name: file.name, source: 'Page images', addedAt: new Date().toISOString() };
        setUploads(current => [image, ...current]);
        setNotice({ text: 'Image uploaded.' });
        router.refresh();
      } else {
        setNotice({ text: result.error ?? 'The image could not be uploaded.', error: true });
      }
    } catch {
      setNotice({ text: 'The image could not be uploaded. Try again.', error: true });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={siteStyles.library}>
      <section className={styles.panel} aria-labelledby="media-upload-heading">
        <div className={styles.panelHeader}>
          <div>
            <h2 id="media-upload-heading">Upload an image</h2>
            <p id="media-upload-help">JPG, PNG or WebP, up to 2 MB. Uploaded images have a public URL.</p>
          </div>
        </div>
        <div className={siteStyles.upload}>
          <input type="file" accept={HOME_IMAGE_TYPES.join(',')} aria-labelledby="media-upload-heading" aria-describedby="media-upload-help" disabled={uploading} onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void upload(file);
          }} />
          {uploading && <p role="status">Uploading image…</p>}
          {notice && <p role={notice.error ? 'alert' : 'status'} className={notice.error ? styles.errorNotice : styles.notice}>{notice.text}</p>}
        </div>
      </section>
      {!library && <p role="alert" className={styles.errorNotice}>Saved images could not be loaded. Refresh the page to try again.</p>}
      {(library || images.length > 0) && <MediaBrowser images={images} incomplete={library?.incomplete ?? false} />}
    </div>
  );
}
