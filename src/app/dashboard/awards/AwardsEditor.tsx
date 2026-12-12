'use client';

import type { ReactNode } from 'react';
import { saveAwardsContent } from '@/app/actions/awards';
import type { AwardsContent, FeaturedRecognition, Recognition } from '@/app/awards/content';
import { AWARDS_ENTRY_LIMIT, FEATURED_ENTRY_LIMIT, awardsFields } from '@/lib/awards-content';
import { inputClass } from '../_components/FormField';
import { EditorSection, ListControls, PageFields, TextField, type Upload } from '../_components/PageEditorFields';
import { PageEditorForm, usePageEditor } from '../_components/PageEditorForm';
import styles from '../dashboard.module.css';

function newRecognition(): Recognition {
  return { id: crypto.randomUUID(), title: '', role: '', period: '', initiative: '', description: '', href: '', linkLabel: '' };
}

function newFeatured(): FeaturedRecognition {
  return { ...newRecognition(), image: { src: '', alt: '', fit: 'contain', focus: '50' } };
}

type RecognitionListProps<T extends Recognition> = {
  items: T[];
  update: (apply: (items: T[]) => T[]) => void;
  upload: Upload;
  uploading: boolean;
  addLabel: string;
  limit: number;
  createItem: () => T;
  extra?: (item: T, change: (apply: (item: T) => T) => void) => ReactNode;
};

function RecognitionList<T extends Recognition>({ items, update, upload, uploading, addLabel, limit, createItem, extra }: RecognitionListProps<T>) {
  return (
    <>
      {items.map((item, index) => {
        const label = item.title || `Entry ${index + 1}`;
        function change(apply: (entry: T) => T) {
          update(current => current.map(entry => entry.id === item.id ? apply(entry) : entry));
        }
        return (
          <EditorSection key={item.id} title={label} initiallyOpen={!item.title}>
            <PageFields fields={awardsFields.item} values={item} upload={upload} change={(key, value) => change(entry => ({ ...entry, [key]: value }))} />
            {extra?.(item, change)}
            <ListControls items={items} index={index} label={label} update={next => update(() => next)} disabled={uploading} />
          </EditorSection>
        );
      })}
      <button type="button" className={styles.secondaryButton} disabled={items.length >= limit} onClick={() => {
        const entry = createItem();
        update(current => [...current, entry]);
      }}>{addLabel}</button>
    </>
  );
}

function FeaturedList(props: Omit<RecognitionListProps<FeaturedRecognition>, 'limit' | 'createItem' | 'extra'>) {
  return (
    <RecognitionList {...props} limit={FEATURED_ENTRY_LIMIT} createItem={newFeatured}
      extra={(item, change) => (
        <>
          <PageFields fields={awardsFields.image} values={item.image} upload={props.upload} change={(key, value) => change(entry => ({ ...entry, image: { ...entry.image, [key]: value } }))} />
          <label className="grid gap-1.5">
            Photo fit
            <select className={inputClass} value={item.image.fit} onChange={event => {
              const fit = event.target.value === 'cover' ? 'cover' : 'contain';
              change(entry => ({ ...entry, image: { ...entry.image, fit } }));
            }}>
              <option value="contain">Show the entire image</option><option value="cover">Fill the frame</option>
            </select>
          </label>
        </>
      )} />
  );
}

export function AwardsEditor({ initial }: { initial: AwardsContent }) {
  const { content, setContent, form, upload } = usePageEditor(initial, saveAwardsContent);
  const { hero, recognition, fellowships } = content;
  const media = { upload, uploading: form.uploading };

  function update<K extends keyof AwardsContent>(key: K, apply: (section: AwardsContent[K]) => AwardsContent[K]) {
    setContent(current => ({ ...current, [key]: apply(current[key]) }));
  }

  return (
    <PageEditorForm form={form} buttonLabel="Publish Awards & Fellowships" success="Awards & Fellowships published.">
      <EditorSection title="Hero and portrait" initiallyOpen>
        <PageFields fields={awardsFields.hero} values={hero} upload={upload} change={(key, value) => update('hero', current => ({ ...current, [key]: value }))} />
      </EditorSection>
      <EditorSection title="Featured award">
        <TextField label="Awards section heading" value={recognition.heading} onChange={heading => update('recognition', current => ({ ...current, heading }))} />
        <PageFields fields={awardsFields.lead} values={recognition.lead} upload={upload} change={(key, value) => update('recognition', current => ({ ...current, lead: { ...current.lead, [key]: value } }))} />
      </EditorSection>
      <EditorSection title="Award photos">
        <FeaturedList items={recognition.featured} update={apply => update('recognition', current => ({ ...current, featured: apply(current.featured) }))} addLabel="Add award photo" {...media} />
      </EditorSection>
      <EditorSection title="Additional recognition">
        <RecognitionList items={recognition.items} update={apply => update('recognition', current => ({ ...current, items: apply(current.items) }))} addLabel="Add recognition" limit={AWARDS_ENTRY_LIMIT} createItem={newRecognition} {...media} />
      </EditorSection>
      <EditorSection title="Featured fellowships">
        <PageFields fields={awardsFields.section} values={fellowships} upload={upload} change={(key, value) => update('fellowships', current => ({ ...current, [key]: value }))} />
        <FeaturedList items={fellowships.featured} update={apply => update('fellowships', current => ({ ...current, featured: apply(current.featured) }))} addLabel="Add featured fellowship" {...media} />
      </EditorSection>
      <EditorSection title="Fellowships and leadership programmes">
        <RecognitionList items={fellowships.items} update={apply => update('fellowships', current => ({ ...current, items: apply(current.items) }))} addLabel="Add fellowship" limit={AWARDS_ENTRY_LIMIT} createItem={newRecognition} {...media} />
      </EditorSection>
    </PageEditorForm>
  );
}
