'use client';

import { saveHomeContent } from '@/app/actions/home';
import { HOME_LIST_LIMIT, type HomeContent } from '@/lib/home-content';
import { inputClass } from '../_components/FormField';
import styles from '../dashboard.module.css';
import { EditorSection, ImageField, ListControls, TextField, replaceItem, type Upload } from '../_components/PageEditorFields';
import { PageEditorForm, usePageEditor } from '../_components/PageEditorForm';
import editorStyles from '../_components/page-editor.module.css';

type SectionField<Key> = {
  key: Key;
  label: string;
  kind?: 'area' | 'image';
  optional?: boolean;
  hint?: string;
};

function SectionFields<T extends Record<keyof T, string>>({ section, fields, update, upload }: {
  section: T;
  fields: readonly SectionField<keyof T>[];
  update: (apply: (current: T) => T) => void;
  upload: Upload;
}) {
  return fields.map(field => {
    const onChange = (value: string) => update(current => ({ ...current, [field.key]: value }));
    const props = { label: field.label, value: section[field.key], optional: field.optional, hint: field.hint, onChange };
    return field.kind === 'image'
      ? <ImageField key={String(field.key)} {...props} upload={upload} />
      : <TextField key={String(field.key)} {...props} area={field.kind === 'area'} />;
  });
}

const markupHint = 'Use **bold** for emphasis and [link text](https://example.com) for a link.';
const videoHint = 'Paste a direct video URL, such as an MP4 or WebM file.';

export function HomeEditor({ initial }: { initial: HomeContent }) {
  const { content, setContent, form, upload } = usePageEditor(initial, saveHomeContent);

  function update<K extends keyof HomeContent>(key: K, value: HomeContent[K]) {
    setContent(current => ({ ...current, [key]: value }));
  }

  function updateSection<K extends keyof HomeContent>(key: K, apply: (section: HomeContent[K]) => HomeContent[K]) {
    setContent(current => ({ ...current, [key]: apply(current[key]) }));
  }

  const { movement, trusted } = content;
  const setCards = (cards: HomeContent['movement']['cards']) => update('movement', { ...movement, cards });
  const setLogos = (logos: HomeContent['trusted']['logos']) => update('trusted', { ...trusted, logos });

  return (
    <PageEditorForm form={form} buttonLabel="Publish homepage" success="Homepage published.">
      <EditorSection title="Hero" initiallyOpen>
        <SectionFields section={content.hero} update={apply => updateSection('hero', apply)} upload={upload} fields={[
          { key: 'headline', label: 'Headline' },
          { key: 'accentText', label: 'Accent text', optional: true, hint: 'Used as the image description or displayed as text when the accent image is empty.' },
          { key: 'accentImage', label: 'Accent image', kind: 'image', optional: true },
          { key: 'video', label: 'Hero video URL', hint: videoHint },
        ]} />
      </EditorSection>
      <EditorSection title="Introduction">
        <TextField label="Introduction text" value={content.intro} onChange={value => update('intro', value)} area hint={markupHint} />
      </EditorSection>
      <EditorSection title="Vision">
        <SectionFields section={content.vision} update={apply => updateSection('vision', apply)} upload={upload} fields={[
          { key: 'heading', label: 'Heading' }, { key: 'body', label: 'Vision text', kind: 'area', hint: markupHint },
          { key: 'image', label: 'Vision image', kind: 'image' }, { key: 'alt', label: 'Image description' },
          { key: 'linkLabel', label: 'Button label' }, { key: 'link', label: 'Button destination' },
        ]} />
      </EditorSection>
      <EditorSection title="Purpose">
        <SectionFields section={content.purpose} update={apply => updateSection('purpose', apply)} upload={upload} fields={[
          { key: 'heading', label: 'Heading' }, { key: 'intro', label: 'Opening paragraph', kind: 'area' },
          { key: 'highlight', label: 'Highlighted statement', kind: 'area' }, { key: 'closing', label: 'Closing paragraph', kind: 'area' },
          { key: 'image', label: 'Purpose image', kind: 'image' }, { key: 'alt', label: 'Image description' },
        ]} />
      </EditorSection>
      <EditorSection title="Approach">
        <SectionFields section={content.approach} update={apply => updateSection('approach', apply)} upload={upload} fields={[
          { key: 'heading', label: 'Heading' }, { key: 'body', label: 'Approach text', kind: 'area', hint: markupHint },
          { key: 'attribution', label: 'Quote introduction', optional: true }, { key: 'quote', label: 'Quote', kind: 'area', optional: true },
          { key: 'closing', label: 'Closing paragraph', kind: 'area', hint: markupHint },
          { key: 'image', label: 'Approach image', kind: 'image' }, { key: 'alt', label: 'Image description' },
        ]} />
      </EditorSection>
      <EditorSection title="Mission video and quote">
        <SectionFields section={content.mission} update={apply => updateSection('mission', apply)} upload={upload} fields={[
          { key: 'video', label: 'Mission video URL', hint: videoHint }, { key: 'quote', label: 'Mission quote', kind: 'area' },
        ]} />
      </EditorSection>
      <EditorSection title="Join the movement">
        <TextField label="Heading" value={movement.heading} onChange={heading => update('movement', { ...movement, heading })} />
        <TextField label="Card button label" value={movement.buttonLabel} onChange={buttonLabel => update('movement', { ...movement, buttonLabel })} />
        {movement.cards.map((card, index) => (
          <fieldset key={card.id} className={editorStyles.entry}>
            <legend>Card {index + 1}</legend>
            <TextField label="Title" value={card.title} onChange={title => setCards(replaceItem(movement.cards, card.id, { title }))} />
            <TextField label="Destination" value={card.link} onChange={link => setCards(replaceItem(movement.cards, card.id, { link }))} />
            <ImageField label="Card image" value={card.image} onChange={image => setContent(current => ({ ...current, movement: { ...current.movement, cards: replaceItem(current.movement.cards, card.id, { image }) } }))} upload={upload} />
            <TextField label="Image description" value={card.alt} onChange={alt => setCards(replaceItem(movement.cards, card.id, { alt }))} optional />
            <label className={editorStyles.checkbox}>
              <input type="checkbox" checked={card.contain} onChange={event => setCards(replaceItem(movement.cards, card.id, { contain: event.target.checked }))} />
              Show the entire image
            </label>
            <ListControls items={movement.cards} index={index} label={card.title || `card ${index + 1}`} update={setCards} disabled={form.uploading} />
          </fieldset>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={movement.cards.length >= HOME_LIST_LIMIT} onClick={() => setCards([...movement.cards, { id: crypto.randomUUID(), title: '', image: '', alt: '', link: '', contain: false }])}>Add card</button>
      </EditorSection>
      <EditorSection title="Trusted By">
        <TextField label="Heading" value={trusted.heading} onChange={heading => update('trusted', { ...trusted, heading })} />
        {trusted.logos.map((logo, index) => (
          <fieldset key={logo.id} className={editorStyles.entry}>
            <legend>Logo {index + 1}</legend>
            <TextField label="Organisation name" value={logo.name} onChange={name => setLogos(replaceItem(trusted.logos, logo.id, { name }))} />
            <ImageField label="Logo image" value={logo.image} onChange={image => setContent(current => ({ ...current, trusted: { ...current.trusted, logos: replaceItem(current.trusted.logos, logo.id, { image }) } }))} upload={upload} />
            <label className={editorStyles.select}>
              Display size
              <select value={logo.size} className={inputClass} onChange={event => {
                const size = event.target.value as typeof logo.size;
                setLogos(replaceItem(trusted.logos, logo.id, { size }));
              }}>
                <option value="small">Small</option><option value="regular">Regular</option><option value="wide">Wide</option>
              </select>
            </label>
            <ListControls items={trusted.logos} index={index} label={logo.name || `logo ${index + 1}`} update={setLogos} disabled={form.uploading} />
          </fieldset>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={trusted.logos.length >= HOME_LIST_LIMIT} onClick={() => setLogos([...trusted.logos, { id: crypto.randomUUID(), name: '', image: '', size: 'regular' }])}>Add logo</button>
      </EditorSection>
    </PageEditorForm>
  );
}
