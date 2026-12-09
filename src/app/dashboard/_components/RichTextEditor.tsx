'use client';

import { RichTextToolbar } from './RichTextToolbar';
import styles from '../dashboard.module.css';

import React, { useCallback, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TiptapImage from '@tiptap/extension-image';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Youtube from '@tiptap/extension-youtube';

import { FontSize } from './extensions/FontSize';
import { LineHeight } from './extensions/LineHeight';
import { cleanPasteHtml } from './utils/cleanPasteHtml';
import { uploadPublicationImage } from '@/app/actions/publications';

type RichTextEditorProps = {
  initialValue?: any;
  onChange: (json: any) => void;
  onAutoSave?: (json: any) => Promise<void>;
  placeholder?: string;
};

export function RichTextEditor({
  initialValue,
  onChange,
  onAutoSave,
  placeholder = 'Write your article body here…',
}: RichTextEditorProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEditorUpdate = useCallback(
    (editorInstance: any) => {
      const json = editorInstance.getJSON();
      onChange(json);

      if (onAutoSave) {
        setSaveStatus('saving');
        if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);

        autoSaveTimerRef.current = setTimeout(async () => {
          try {
            await onAutoSave(json);
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 3000);
          } catch {
            setSaveStatus('idle');
          }
        }, 12000); // 12 seconds
      }
    },
    [onChange, onAutoSave]
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4],
        },
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      FontSize,
      LineHeight,
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#EC4899] underline hover:text-[#0B1F4D] transition-colors',
        },
      }),
      TiptapImage.configure({
        HTMLAttributes: {
          class: 'my-6 rounded-none shadow-md max-w-full h-auto mx-auto border border-gray-100',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: initialValue || '',
    editorProps: {
      attributes: {
        class:
          'prose prose-slate max-w-none min-h-[380px] p-4 md:p-6 text-gray-800 text-base leading-relaxed focus:outline-none font-sans',
      },
      transformPastedHTML(html) {
        return cleanPasteHtml(html);
      },
      handlePaste(_view, event) {
        const items = Array.from(event.clipboardData?.items || []);
        const imageItem = items.find((item) => item.type.startsWith('image/'));
        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            event.preventDefault();
            uploadAndInsertFile(file);
            return true;
          }
        }
        return false;
      },
      handleDrop(_view, event, _slice, moved) {
        if (!moved && event.dataTransfer?.files?.length) {
          const file = event.dataTransfer.files[0];
          if (file && file.type.startsWith('image/')) {
            event.preventDefault();
            uploadAndInsertFile(file);
            return true;
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      handleEditorUpdate(ed);
    },
  });

  const uploadAndInsertFile = useCallback(
    async (file: File) => {
      if (!file || !editor) return;

      setIsUploading(true);
      try {
        let imageUrl: string | null = null;

        // 1. Try server action upload first
        try {
          const formData = new FormData();
          formData.append('image', file);
          const res = await uploadPublicationImage(formData);
          if (res?.url) {
            imageUrl = res.url;
          }
        } catch (serverErr) {
          console.warn('Server upload failed, switching to client FileReader:', serverErr);
        }

        // 2. Client-side fallback via FileReader (reads image directly in browser if server request fails)
        if (!imageUrl) {
          imageUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error('Failed to read image file'));
            reader.readAsDataURL(file);
          });
        }

        if (imageUrl) {
          editor.chain().focus().setImage({ src: imageUrl }).run();
        }
      } catch (err: any) {
        console.error('Image insertion error:', err);
        alert(err?.message || 'Failed to insert image.');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    },
    [editor]
  );

  const addImage = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const addVideoEmbed = useCallback(() => {
    if (!editor) return;
    const url = window.prompt('Enter YouTube or video URL:');
    if (!url) return;
    editor.chain().focus().setYoutubeVideo({ src: url }).run();
  }, [editor]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadAndInsertFile(file);
    }
  };

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL link:', previousUrl);

    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  const characterCount = editor.getText().length;
  const wordCount = editor
    .getText()
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // Handle Indent / Outdent
  const handleIndent = () => {
    if (editor.isActive('taskList')) {
      editor.chain().focus().sinkListItem('taskItem').run();
    } else if (editor.isActive('bulletList') || editor.isActive('orderedList')) {
      editor.chain().focus().sinkListItem('listItem').run();
    }
  };

  const handleOutdent = () => {
    if (editor.isActive('taskList')) {
      editor.chain().focus().liftListItem('taskItem').run();
    } else if (editor.isActive('bulletList') || editor.isActive('orderedList')) {
      editor.chain().focus().liftListItem('listItem').run();
    }
  };

  return (
    <div className={styles.editor}>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" aria-label="Choose an article image" />
      <RichTextToolbar editor={editor} uploading={isUploading} onImage={addImage} onVideo={addVideoEmbed} onLink={setLink} onIndent={handleIndent} onOutdent={handleOutdent} />
      <EditorContent editor={editor} />
      <p className={styles.editorHelp}>Paste from Word or Google Docs to preserve headings, bold text, and lists.</p>
      <div className={styles.editorFooter}>
        <span>{wordCount} words / {characterCount} characters</span>
        {onAutoSave && <span role="status" className={styles.saveStatus}>{saveStatus === "saving" ? "Saving draft..." : saveStatus === "saved" ? "Draft saved" : "Draft autosave enabled"}</span>}
      </div>
    </div>
  );
}
