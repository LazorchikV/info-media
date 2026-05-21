'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style';
import { useEffect, useState } from 'react';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

const fontSizes = [
  { label: 'Розмір', value: '' },
  { label: '14 px', value: '14px' },
  { label: '16 px', value: '16px' },
  { label: '18 px', value: '18px' },
  { label: '22 px', value: '22px' },
  { label: '28 px', value: '28px' },
];

export function RichTextEditor({ label, value, onChange, placeholder }: Props) {
  const [sourceMode, setSourceMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [toolbarTick, setToolbarTick] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, linkOnPaste: true } }),
      TextStyle,
      FontFamily,
      FontSize,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: placeholder || 'Введіть текст новини...' }),
    ],
    content: value || '',
    editorProps: { attributes: { class: 'rich-editor tiptap-editor-content', spellcheck: 'true' } },
    onUpdate: ({ editor }) => {
      onChange(editor.isEmpty ? '' : editor.getHTML());
      setToolbarTick((current) => current + 1);
    },
    onSelectionUpdate: () => setToolbarTick((current) => current + 1),
  });

  useEffect(() => {
    if (!editor || sourceMode) return;
    const currentHtml = editor.isEmpty ? '' : editor.getHTML();
    const nextHtml = value || '';
    if (currentHtml !== nextHtml) editor.commands.setContent(nextHtml, { emitUpdate: false });
  }, [editor, sourceMode, value]);

  function setLink() {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href || '';
    const url = window.prompt('Вставте URL посилання', previousUrl);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }

  function insertHtml(kind: 'image' | 'video' | 'embed') {
    if (!editor) return;
    const url = window.prompt(kind === 'image' ? 'URL зображення' : kind === 'video' ? 'URL відео' : 'Embed URL або iframe');
    if (!url?.trim()) return;
    const html = kind === 'image'
      ? `<figure><img src="${url.trim()}" alt="" /></figure>`
      : kind === 'video'
        ? `<figure><video controls src="${url.trim()}"></video></figure>`
        : url.trim().startsWith('<iframe')
          ? url.trim()
          : `<iframe src="${url.trim()}" loading="lazy"></iframe>`;
    editor.chain().focus().insertContent(html).run();
  }

  function toggleSourceMode() {
    if (!editor) {
      setSourceMode((current) => !current);
      return;
    }
    if (sourceMode) editor.commands.setContent(value || '', { emitUpdate: false });
    else onChange(editor.isEmpty ? '' : editor.getHTML());
    setSourceMode((current) => !current);
  }

  const isDisabled = !editor;
  void toolbarTick;

  return (
    <div className={`rich-text-field ${fullscreen ? 'is-fullscreen' : ''}`}>
      <div className="rich-text-header">
        <span className="rich-text-title">{label}</span>
        <div className="rich-text-actions">
          <button type="button" className="button secondary small" onClick={toggleSourceMode}>{sourceMode ? 'Візуальний' : 'HTML'}</button>
          <button type="button" className="button secondary small" onClick={() => setFullscreen((current) => !current)}>{fullscreen ? 'Згорнути' : '⛶'}</button>
        </div>
      </div>

      {!sourceMode && (
        <>
          <div className="rich-toolbar" aria-label="Text formatting toolbar">
            <button type="button" className={`button secondary small ${editor?.isActive('heading', { level: 2 }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
            <button type="button" className={`button secondary small ${editor?.isActive('heading', { level: 3 }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>
            <button type="button" className={`button secondary small ${editor?.isActive('bold') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleBold().run()}>B</button>
            <button type="button" className={`button secondary small ${editor?.isActive('italic') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleItalic().run()}>I</button>
            <button type="button" className={`button secondary small ${editor?.isActive('bulletList') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleBulletList().run()}>•</button>
            <button type="button" className={`button secondary small ${editor?.isActive('orderedList') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>1.</button>
            <button type="button" className="button secondary small" disabled={isDisabled} onClick={() => editor?.chain().focus().setTextAlign('center').run()}>↔</button>
            <button type="button" className={`button secondary small ${editor?.isActive('link') ? 'active' : ''}`} disabled={isDisabled} onClick={setLink}>🔗</button>
            <button type="button" className="button secondary small" disabled={isDisabled} onClick={() => insertHtml('image')}>▧</button>
            <button type="button" className="button secondary small" disabled={isDisabled} onClick={() => insertHtml('video')}>▶</button>
            <button type="button" className="button secondary small" disabled={isDisabled} onClick={() => insertHtml('embed')}>{'<>'}</button>
            <select className="toolbar-select" defaultValue="" disabled={isDisabled} onChange={(event) => {
              const nextValue = event.target.value;
              if (nextValue) editor?.chain().focus().setFontSize(nextValue).run();
              else editor?.chain().focus().unsetFontSize().run();
              event.target.value = '';
            }}>
              {fontSizes.map((option) => <option key={option.label} value={option.value} disabled={!option.value}>{option.label}</option>)}
            </select>
          </div>
          <small>Редактор підтримує картинки, відео, embeds і посилання в будь-якому місці тексту</small>
          <EditorContent editor={editor} />
        </>
      )}

      {sourceMode && <textarea className="rich-source-textarea" value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder || 'Введіть текст або HTML новини...'} rows={fullscreen ? 28 : 16} />}
    </div>
  );
}
