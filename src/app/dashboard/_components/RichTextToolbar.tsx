'use client';

import type { Editor } from '@tiptap/react';
import styles from '../dashboard.module.css';

type Props = {
  editor: Editor;
  uploading: boolean;
  onImage: () => void;
  onVideo: () => void;
  onLink: () => void;
  onIndent: () => void;
  onOutdent: () => void;
};

export function RichTextToolbar({ editor, uploading, onImage, onVideo, onLink, onIndent, onOutdent }: Props) {
  const heading = [2, 3, 4].find(level => editor.isActive('heading', { level }));
  const actions = [
    { label: 'Bold', active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { label: 'Italic', active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { label: 'Underline', active: editor.isActive('underline'), run: () => editor.chain().focus().toggleUnderline().run() },
    { label: 'Bullets', active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: 'Numbered list', active: editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: 'Checklist', active: editor.isActive('taskList'), run: () => editor.chain().focus().toggleTaskList().run() },
    { label: 'Quote', active: editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
  ];

  return (
    <div className={styles.editorToolbar}>
      <div className={styles.editorControls}>
        <label>Text style<select value={heading || 'p'} onChange={event => {
          if (event.target.value === 'p') editor.chain().focus().setParagraph().run();
          else editor.chain().focus().toggleHeading({ level: Number(event.target.value) as 2 | 3 | 4 }).run();
        }}><option value="p">Paragraph</option><option value="2">Heading 2</option><option value="3">Heading 3</option><option value="4">Heading 4</option></select></label>
        <label>Size<select value={editor.getAttributes('textStyle').fontSize || ''} onChange={event => {
          if (event.target.value) editor.chain().focus().setFontSize(event.target.value).run();
          else editor.chain().focus().unsetFontSize().run();
        }}><option value="">Default size</option>{[12, 14, 16, 18, 20, 24].map(size => <option value={`${size}px`} key={size}>{size}px</option>)}</select></label>
        <label>Alignment<select value={editor.getAttributes('paragraph').textAlign || editor.getAttributes('heading').textAlign || 'left'} onChange={event => editor.chain().focus().setTextAlign(event.target.value).run()}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option><option value="justify">Justified</option></select></label>
        <label>Line spacing<select value={editor.getAttributes('paragraph').lineHeight || 'normal'} onChange={event => {
          if (event.target.value === 'normal') editor.chain().focus().unsetLineHeight().run();
          else editor.chain().focus().setLineHeight(event.target.value).run();
        }}><option value="normal">Default spacing</option><option value="1.2">Compact</option><option value="1.5">Normal</option><option value="1.75">Relaxed</option><option value="2.0">Double</option></select></label>
        <label>Text color<select value={editor.getAttributes('textStyle').color || ''} onChange={event => {
          if (event.target.value) editor.chain().focus().setColor(event.target.value).run();
          else editor.chain().focus().unsetColor().run();
        }}><option value="">Default color</option><option value="#0B1F4D">Navy</option><option value="#1F5AA6">Blue</option><option value="#EC4899">Pink</option><option value="#32C5FF">Cyan</option><option value="#2D3748">Body text</option></select></label>
        <label>Highlight<select value={editor.getAttributes('highlight').color || ''} onChange={event => {
          if (event.target.value) editor.chain().focus().setHighlight({ color: event.target.value }).run();
          else editor.chain().focus().unsetHighlight().run();
        }}><option value="">No highlight</option><option value="#FCE7F3">Soft pink</option><option value="#F5F7FA">Soft blue</option></select></label>
      </div>
      <div role="group" aria-label="Text formatting" className={styles.editorActions}>
        {actions.map(action => <button type="button" key={action.label} aria-pressed={action.active} onClick={action.run}>{action.label}</button>)}
        <button type="button" onClick={onOutdent}>Decrease indent</button>
        <button type="button" onClick={onIndent}>Increase indent</button>
        <button type="button" onClick={onLink}>Add link</button>
        {editor.isActive('link') && <button type="button" onClick={() => editor.chain().focus().unsetLink().run()}>Remove link</button>}
        <button type="button" onClick={onImage} disabled={uploading}>{uploading ? 'Uploading image...' : 'Add image'}</button>
        <button type="button" onClick={onVideo}>Embed video</button>
        <button type="button" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>Clear formatting</button>
        <button type="button" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>Undo</button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>Redo</button>
      </div>
    </div>
  );
}
