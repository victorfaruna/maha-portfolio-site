'use client';

import { saveAiSolutionsContent } from '@/app/actions/ai-solutions';
import type { AiInitiative, AiSolutionsContent } from '@/app/ai-solutions/content';
import { AI_INITIATIVE_LIMIT, AI_SERVICE_LIMIT, aiFields, type AiContentField } from '@/lib/ai-solutions-content';
import { EditorSection, ImageField, ListControls, TextField, TextListField, replaceItem, type Upload } from '../_components/PageEditorFields';
import { PageEditorForm, usePageEditor } from '../_components/PageEditorForm';
import styles from '../dashboard.module.css';

function CopyFields<S extends Record<string, AiContentField>>({ fields, values, change, upload }: {
  fields: S;
  values: Record<keyof S, string>;
  change: (key: keyof S, value: string) => void;
  upload: Upload;
}) {
  return (Object.keys(fields) as (keyof S & string)[]).map(key => {
    const field = fields[key];
    const props = { label: field.label, value: values[key], onChange: (value: string) => change(key, value), optional: field.optional };
    return field.kind === 'image'
      ? <ImageField key={key} {...props} upload={upload} />
      : <TextField key={key} {...props} area={field.kind === 'area'} />;
  });
}

function newInitiative(): AiInitiative {
  return {
    id: crypto.randomUUID(), name: '', category: '', title: '', subtitle: '', eyebrow: '', description: '',
    caption: '', framework: '', frameworkNote: '', items: [], logo: '', logoAlt: '', href: '', cta: '',
  };
}

export function AiSolutionsEditor({ initial }: { initial: AiSolutionsContent }) {
  const { content, setContent, form, upload } = usePageEditor(initial, saveAiSolutionsContent);

  function update<K extends keyof AiSolutionsContent>(key: K, apply: (section: AiSolutionsContent[K]) => AiSolutionsContent[K]) {
    setContent(current => ({ ...current, [key]: apply(current[key]) }));
  }

  const { hero, principles, expertise, services, initiativesIntro, initiatives, closing } = content;

  return (
    <PageEditorForm form={form} buttonLabel="Publish AI Solutions" success="AI Solutions published.">
      <EditorSection title="Hero and guiding principles" initiallyOpen>
        <CopyFields fields={aiFields.hero} values={hero} upload={upload} change={(key, value) => update('hero', current => ({ ...current, [key]: value }))} />
        <TextListField label="Guiding principles" items={principles} onChange={items => update('principles', () => items)} />
      </EditorSection>
      <EditorSection title="Expertise and services">
        <CopyFields fields={aiFields.expertise} values={expertise} upload={upload} change={(key, value) => update('expertise', current => ({ ...current, [key]: value }))} />
        {services.map((service, index) => (
          <EditorSection key={service.id} title={service.title || `Service ${index + 1}`} initiallyOpen={!service.title}>
            <CopyFields fields={aiFields.service} values={service} upload={upload} change={(key, value) => update('services', current => replaceItem(current, service.id, { [key]: value }))} />
            <TextListField label="Service points" items={service.items} optional onChange={items => update('services', current => replaceItem(current, service.id, { items }))} />
            <ListControls items={services} index={index} label={service.title || `service ${index + 1}`} update={next => update('services', () => next)} disabled={form.uploading} minItems={1} />
          </EditorSection>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={services.length >= AI_SERVICE_LIMIT} onClick={() => update('services', current => [...current, { id: crypto.randomUUID(), title: '', description: '', items: [] }])}>Add service</button>
      </EditorSection>
      <EditorSection title="Initiatives">
        <CopyFields fields={aiFields.initiativesIntro} values={initiativesIntro} upload={upload} change={(key, value) => update('initiativesIntro', current => ({ ...current, [key]: value }))} />
        {initiatives.map((initiative, index) => (
          <EditorSection key={initiative.id} title={initiative.name || `Initiative ${index + 1}`} initiallyOpen={!initiative.name}>
            <CopyFields fields={aiFields.initiative} values={initiative} upload={upload} change={(key, value) => update('initiatives', current => replaceItem(current, initiative.id, { [key]: value }))} />
            <TextListField label="Initiative points" items={initiative.items} optional onChange={items => update('initiatives', current => replaceItem(current, initiative.id, { items }))} />
            <ListControls items={initiatives} index={index} label={initiative.name || `initiative ${index + 1}`} update={next => update('initiatives', () => next)} disabled={form.uploading} minItems={1} />
          </EditorSection>
        ))}
        <button type="button" className={styles.secondaryButton} disabled={initiatives.length >= AI_INITIATIVE_LIMIT} onClick={() => update('initiatives', current => [...current, newInitiative()])}>Add initiative</button>
      </EditorSection>
      <EditorSection title="Closing quote and contact button">
        <CopyFields fields={aiFields.closing} values={closing} upload={upload} change={(key, value) => update('closing', current => ({ ...current, [key]: value }))} />
      </EditorSection>
    </PageEditorForm>
  );
}
