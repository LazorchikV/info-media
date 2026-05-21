'use client';

import { Mark, mergeAttributes } from '@tiptap/core';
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


const UnderlineMark = Mark.create({
  name: 'underline',

  parseHTML() {
    return [
      { tag: 'u' },
      {
        style: 'text-decoration',
        getAttrs: (value) => (typeof value === 'string' && value.includes('underline') ? {} : false),
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['u', mergeAttributes(HTMLAttributes), 0];
  },
});

const fontSizes = [
  { label: 'Розмір', value: '' },
  { label: '14 px', value: '14px' },
  { label: '16 px', value: '16px' },
  { label: '18 px', value: '18px' },
  { label: '22 px', value: '22px' },
  { label: '28 px', value: '28px' },
];

const fontFamilies = [
  { label: 'Шрифт', value: '' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: 'Times New Roman, Times, serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
];

export function RichTextEditor({ label, value, onChange, placeholder }: Props) {
  const [sourceMode, setSourceMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [toolbarTick, setToolbarTick] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
        },
      }),
      TextStyle,
      UnderlineMark,
      FontFamily,
      FontSize,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Placeholder.configure({
        placeholder: placeholder || 'Введіть текст новини...',
      }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: 'rich-editor tiptap-editor-content',
        spellcheck: 'true',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.isEmpty ? '' : editor.getHTML());
      setToolbarTick((current) => current + 1);
    },
    onSelectionUpdate: () => {
      setToolbarTick((current) => current + 1);
    },
  });

  useEffect(() => {
    if (!editor || sourceMode) return;

    const currentHtml = editor.isEmpty ? '' : editor.getHTML();
    const nextHtml = value || '';

    if (currentHtml !== nextHtml) {
      editor.commands.setContent(nextHtml, { emitUpdate: false });
    }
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

  function toggleSourceMode() {
    if (!editor) {
      setSourceMode((current) => !current);
      return;
    }

    if (sourceMode) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    } else {
      onChange(editor.isEmpty ? '' : editor.getHTML());
    }

    setSourceMode((current) => !current);
  }

  const isDisabled = !editor;
  void toolbarTick;

  return (
    <div className={`rich-text-field ${fullscreen ? 'is-fullscreen' : ''}`}>
      <div className="rich-text-header">
        <span className="rich-text-title">{label}</span>
        <div className="rich-text-actions">
          <button type="button" className="button secondary small" onClick={toggleSourceMode}>
            {sourceMode ? 'Візуальний режим' : 'HTML режим'}
          </button>
          <button type="button" className="button secondary small" onClick={() => setFullscreen((current) => !current)}>
            {fullscreen ? 'Згорнути' : 'Повний екран'}
          </button>
        </div>
      </div>

      {!sourceMode && (
        <>
          <div className="rich-toolbar" aria-label="Text formatting toolbar">
            <button type="button" className={`button secondary small ${editor?.isActive('bold') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleBold().run()}>
              Bold
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('italic') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleItalic().run()}>
              Italic
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('underline') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleMark('underline').run()}>
              Underline
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('bulletList') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
              • List
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('orderedList') ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
              1. List
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('heading', { level: 2 }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
              H2
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('heading', { level: 3 }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>
              H3
            </button>
            <button type="button" className="button secondary small" disabled={isDisabled} onClick={() => editor?.chain().focus().setParagraph().run()}>
              P
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive({ textAlign: 'left' }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().setTextAlign('left').run()}>
              Left
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive({ textAlign: 'center' }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().setTextAlign('center').run()}>
              Center
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive({ textAlign: 'right' }) ? 'active' : ''}`} disabled={isDisabled} onClick={() => editor?.chain().focus().setTextAlign('right').run()}>
              Right
            </button>
            <button type="button" className={`button secondary small ${editor?.isActive('link') ? 'active' : ''}`} disabled={isDisabled} onClick={setLink}>
              Link
            </button>
            <button type="button" className="button secondary small" disabled={isDisabled} onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}>
              Clear
            </button>
            <select
              className="toolbar-select"
              defaultValue=""
              disabled={isDisabled}
              onChange={(event) => {
                const nextValue = event.target.value;
                if (nextValue) {
                  editor?.chain().focus().setFontSize(nextValue).run();
                } else {
                  editor?.chain().focus().unsetFontSize().run();
                }
                event.target.value = '';
              }}
            >
              {fontSizes.map((option) => (
                <option key={option.label} value={option.value} disabled={!option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              className="toolbar-select"
              defaultValue=""
              disabled={isDisabled}
              onChange={(event) => {
                const nextValue = event.target.value;
                if (nextValue) {
                  editor?.chain().focus().setFontFamily(nextValue).run();
                } else {
                  editor?.chain().focus().unsetFontFamily().run();
                }
                event.target.value = '';
              }}
            >
              {fontFamilies.map((option) => (
                <option key={option.label} value={option.value} disabled={!option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="rich-editor-wrap">
            <EditorContent editor={editor} />
          </div>
          <small>Редактор побудований на Tiptap. Для довгої статті можна увімкнути “Повний екран”.</small>
        </>
      )}

      {sourceMode && (
        <textarea
          className="rich-source-textarea"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder || 'Введіть текст або HTML новини...'}
          rows={fullscreen ? 28 : 16}
        />
      )}
    </div>
  );
}
