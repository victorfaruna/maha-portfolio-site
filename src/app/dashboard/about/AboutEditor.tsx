'use client';

import { saveAboutContent } from '@/app/actions/about';
import { ABOUT_EDUCATION_LIMIT, ABOUT_MILESTONE_LIMIT, ABOUT_PHOTO_LIMIT, type AboutContent, type AboutPhoto } from '@/lib/about-content';
import { EditorSection, ImageField, ListControls, TextField, replaceItem, type Upload } from '../_components/PageEditorFields';
import { PageEditorForm, usePageEditor } from '../_components/PageEditorForm';
import styles from '../dashboard.module.css';

const formatting = 'Use a blank line between paragraphs. Use **bold**, *italics*, and [link text](https://example.com) for formatting.';
const newPhoto = (): AboutPhoto => ({ id: crypto.randomUUID(), src: '', alt: '', focus: '50' });

type PhotoControls = { upload: Upload; uploading: boolean };

function PhotoFields({ photo, label, update, upload, crop = true }: {
  photo: AboutPhoto;
  label: string;
  update: (changes: Partial<AboutPhoto>) => void;
  upload: Upload;
  crop?: boolean;
}) {
  return (
    <>
      <ImageField label={label} value={photo.src} onChange={src => update({ src })} upload={upload} />
      <TextField label="Image description" value={photo.alt} onChange={alt => update({ alt })} />
      {crop && <TextField label="Vertical crop focus" value={photo.focus} onChange={focus => update({ focus })} hint="Enter a number from 0 (top) to 100 (bottom). 50 keeps the crop centred." />}
    </>
  );
}

function PhotoList({ photos, label, update, upload, uploading }: PhotoControls & {
  photos: AboutPhoto[];
  label: string;
  update: (apply: (photos: AboutPhoto[]) => AboutPhoto[]) => void;
}) {
  return (
    <>
      {photos.map((photo, index) => (
        <EditorSection title={photo.alt || `Photo ${index + 1}`} key={photo.id} initiallyOpen={!photo.src}>
          <PhotoFields photo={photo} label="Photo" update={changes => update(current => replaceItem(current, photo.id, changes))} upload={upload} />
          <ListControls items={photos} index={index} label={photo.alt || `photo ${index + 1}`} update={next => update(() => next)} disabled={uploading} />
        </EditorSection>
      ))}
      <button type="button" className={styles.secondaryButton} disabled={photos.length >= ABOUT_PHOTO_LIMIT} onClick={() => update(current => [...current, newPhoto()])}>{label}</button>
    </>
  );
}

export function AboutEditor({ initial }: { initial: AboutContent }) {
  const { content, setContent, form, upload } = usePageEditor(initial, saveAboutContent);
  const { hero, bio, journey, academia } = content;
  const media = { upload, uploading: form.uploading };

  function update<K extends keyof AboutContent>(key: K, apply: (section: AboutContent[K]) => AboutContent[K]) {
    setContent(current => ({ ...current, [key]: apply(current[key]) }));
  }

  type Milestone = AboutContent['journey']['milestones'][number];
  function updateMilestone(id: string, apply: (item: Milestone) => Milestone) {
    update('journey', current => ({ ...current, milestones: current.milestones.map(item => item.id === id ? apply(item) : item) }));
  }

  return (
    <PageEditorForm form={form} buttonLabel="Publish About page" success="About page published.">
      <EditorSection title="Hero photo" initiallyOpen>
        <PhotoFields photo={hero} label="Hero photo" update={changes => update('hero', current => ({ ...current, ...changes }))} upload={upload} />
      </EditorSection>
      <EditorSection title="Biography and recognition">
        <TextField label="Biography" value={bio.body} onChange={body => update('bio', current => ({ ...current, body }))} area hint={formatting} />
        <EditorSection title="Books photo">
          <PhotoFields photo={bio.books} label="Books photo" update={changes => update('bio', current => ({ ...current, books: { ...current.books, ...changes } }))} upload={upload} crop={false} />
        </EditorSection>
        <TextField label="Story heading" value={bio.storyHeading} onChange={storyHeading => update('bio', current => ({ ...current, storyHeading }))} />
        <TextField label="Story text" value={bio.story} onChange={story => update('bio', current => ({ ...current, story }))} area hint={formatting} />
        <TextField label="Recognition text" value={bio.recognition} onChange={recognition => update('bio', current => ({ ...current, recognition }))} area hint={formatting} />
        <TextField label="Recognition quote" value={bio.quote} onChange={quote => update('bio', current => ({ ...current, quote }))} area optional />
      </EditorSection>
      <EditorSection title="Journey introduction">
        <TextField label="Journey heading" value={journey.heading} onChange={heading => update('journey', current => ({ ...current, heading }))} />
        <TextField label="Journey subtitle" value={journey.subtitle} onChange={subtitle => update('journey', current => ({ ...current, subtitle }))} />
        <TextField label="Journey introduction" value={journey.intro} onChange={intro => update('journey', current => ({ ...current, intro }))} area hint={formatting} />
        <TextField label="Highlighted line" value={journey.emphasis} onChange={emphasis => update('journey', current => ({ ...current, emphasis }))} optional />
        <PhotoList photos={journey.introductoryPhotos} label="Add introduction photo" update={apply => update('journey', current => ({ ...current, introductoryPhotos: apply(current.introductoryPhotos) }))} {...media} />
      </EditorSection>
      <EditorSection title="Journey timeline">
        {journey.milestones.map((item, index) => (
          <EditorSection key={item.id} title={item.title ? `${item.period} · ${item.title}` : `Milestone ${index + 1}`} initiallyOpen={!item.title}>
            <TextField label="Period" value={item.period} onChange={period => updateMilestone(item.id, current => ({ ...current, period }))} />
            <TextField label="Milestone title" value={item.title} onChange={title => updateMilestone(item.id, current => ({ ...current, title }))} />
            <TextField label="Milestone description" value={item.body} onChange={body => updateMilestone(item.id, current => ({ ...current, body }))} area hint={formatting} />
            <PhotoList photos={item.photos} label="Add milestone photo" update={apply => updateMilestone(item.id, current => ({ ...current, photos: apply(current.photos) }))} {...media} />
            <ListControls items={journey.milestones} index={index} label={item.title || `milestone ${index + 1}`} update={milestones => update('journey', current => ({ ...current, milestones }))} disabled={form.uploading} />
          </EditorSection>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={journey.milestones.length >= ABOUT_MILESTONE_LIMIT} onClick={() => update('journey', current => ({
          ...current, milestones: [...current.milestones, { id: crypto.randomUUID(), period: '', title: '', body: '', photos: [] }],
        }))}>Add milestone</button>
      </EditorSection>
      <EditorSection title="Journey photo gallery">
        <PhotoList photos={journey.gallery} label="Add gallery photo" update={apply => update('journey', current => ({ ...current, gallery: apply(current.gallery) }))} {...media} />
      </EditorSection>
      <EditorSection title="Looking Ahead">
        <TextField label="Looking Ahead heading" value={journey.outlookHeading} onChange={outlookHeading => update('journey', current => ({ ...current, outlookHeading }))} />
        <TextField label="Looking Ahead text" value={journey.outlook} onChange={outlook => update('journey', current => ({ ...current, outlook }))} area hint={formatting} />
        <TextField label="Looking Ahead quote" value={journey.quote} onChange={quote => update('journey', current => ({ ...current, quote }))} area optional />
      </EditorSection>
      <EditorSection title="Education">
        <TextField label="Education heading" value={academia.heading} onChange={heading => update('academia', current => ({ ...current, heading }))} />
        <EditorSection title="Education photo">
          <PhotoFields photo={academia.photo} label="Education photo" update={changes => update('academia', current => ({ ...current, photo: { ...current.photo, ...changes } }))} upload={upload} />
        </EditorSection>
        {academia.entries.map((entry, index) => (
          <EditorSection key={entry.id} title={entry.institution || `Education entry ${index + 1}`} initiallyOpen={!entry.institution}>
            <TextField label="Year or period" value={entry.year} onChange={year => update('academia', current => ({ ...current, entries: replaceItem(current.entries, entry.id, { year }) }))} />
            <TextField label="Institution" value={entry.institution} onChange={institution => update('academia', current => ({ ...current, entries: replaceItem(current.entries, entry.id, { institution }) }))} />
            <TextField label="Qualification and details" value={entry.degree} onChange={degree => update('academia', current => ({ ...current, entries: replaceItem(current.entries, entry.id, { degree }) }))} area />
            <ListControls items={academia.entries} index={index} label={entry.institution || `education entry ${index + 1}`} update={entries => update('academia', current => ({ ...current, entries }))} disabled={form.uploading} />
          </EditorSection>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={academia.entries.length >= ABOUT_EDUCATION_LIMIT} onClick={() => update('academia', current => ({
          ...current, entries: [...current.entries, { id: crypto.randomUUID(), year: '', institution: '', degree: '' }],
        }))}>Add education entry</button>
      </EditorSection>
    </PageEditorForm>
  );
}
