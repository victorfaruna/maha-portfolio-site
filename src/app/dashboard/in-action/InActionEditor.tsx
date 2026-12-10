'use client';

import { saveInActionContent } from '@/app/actions/in-action';
import type { AiGalleryPhoto } from '@/app/ai-solutions/content';
import { AI_PHOTO_LIMIT, type InActionContent } from '@/lib/ai-solutions-content';
import { inputClass } from '../_components/FormField';
import { EditorSection, ImageField, ListControls, TextField, TextListField, replaceItem } from '../_components/PageEditorFields';
import { PageEditorForm, usePageEditor } from '../_components/PageEditorForm';
import styles from '../dashboard.module.css';

export function InActionEditor({ initial }: { initial: InActionContent }) {
  const { content, setContent, form, upload } = usePageEditor(initial, saveInActionContent);
  const { title, lead, hero, paragraphs, photos } = content;

  function update<K extends keyof InActionContent>(key: K, apply: (value: InActionContent[K]) => InActionContent[K]) {
    setContent(current => ({ ...current, [key]: apply(current[key]) }));
  }

  function updatePhoto(id: string, values: Partial<AiGalleryPhoto>) {
    update('photos', current => replaceItem(current, id, values));
  }

  return (
    <PageEditorForm form={form} buttonLabel="Publish In Action" success="In Action published.">
      <EditorSection title="Hero" initiallyOpen>
        <TextField label="Page title" value={title} onChange={value => update('title', () => value)} />
        <TextListField label="Opening lines" items={lead} optional onChange={items => update('lead', () => items)} />
        <ImageField label="Hero photo" value={hero.src} upload={upload} onChange={src => update('hero', current => ({ ...current, src }))} />
        <TextField label="Hero photo description" value={hero.alt} onChange={alt => update('hero', current => ({ ...current, alt }))} />
      </EditorSection>
      <EditorSection title="Page text">
        <TextListField label="In Action paragraphs" items={paragraphs} paragraphs onChange={items => update('paragraphs', () => items)} />
      </EditorSection>
      <EditorSection title="Photo gallery">
        {photos.map((photo, index) => (
          <EditorSection key={photo.id} title={photo.alt || `Gallery photo ${index + 1}`} initiallyOpen={!photo.src}>
            <ImageField label="Gallery photo" value={photo.src} upload={upload} onChange={src => updatePhoto(photo.id, { src })} />
            <TextField label="Gallery photo description" value={photo.alt} onChange={alt => updatePhoto(photo.id, { alt })} />
            <label className="grid gap-1.5">
              Photo layout
              <select className={inputClass} value={photo.layout} onChange={event => updatePhoto(photo.id, { layout: event.target.value as AiGalleryPhoto['layout'] })}>
                <option value="lead">Featured</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <ListControls items={photos} index={index} label={photo.alt || `photo ${index + 1}`} update={items => update('photos', () => items)} disabled={form.uploading} />
          </EditorSection>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={photos.length >= AI_PHOTO_LIMIT} onClick={() => update('photos', current => [
          ...current, { id: crypto.randomUUID(), src: '', alt: '', layout: 'landscape' },
        ])}>Add gallery photo</button>
      </EditorSection>
    </PageEditorForm>
  );
}
