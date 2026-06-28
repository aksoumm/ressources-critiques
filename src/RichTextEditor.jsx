import React, { useCallback, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Youtube from '@tiptap/extension-youtube';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { supabase } from './supabase';

const MAX_SIZE_BYTES = 400 * 1024;
const MAX_WIDTH_PX = 1200;

const SIZE_OPTIONS = [
  { label: '25%', value: '25%' },
  { label: '50%', value: '50%' },
  { label: '75%', value: '75%' },
  { label: '100%', value: '100%' },
];

const ALIGN_OPTIONS = [
  { label: '⬅', value: 'left',   title: 'Gauche' },
  { label: '↔', value: 'center', title: 'Centrer' },
  { label: '➡', value: 'right',  title: 'Droite' },
];

// Image extension avec attributs width + align
const ImageWithSize = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '100%',
        renderHTML: ({ width }) => ({
          style: `width:${width};height:auto;max-width:100%;`,
        }),
        parseHTML: (el) => el.style.width || '100%',
      },
      align: {
        default: 'left',
        renderHTML: ({ align }) => {
          if (align === 'center') return { style: 'display:block;margin-left:auto;margin-right:auto;' };
          if (align === 'right')  return { style: 'display:block;margin-left:auto;margin-right:0;' };
          return { style: 'display:block;margin-left:0;margin-right:auto;' };
        },
        parseHTML: (el) => {
          if (el.style.marginLeft === 'auto' && el.style.marginRight === 'auto') return 'center';
          if (el.style.marginLeft === 'auto') return 'right';
          return 'left';
        },
      },
    };
  },
});

async function compressImage(file) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, MAX_WIDTH_PX / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      let quality = 0.85;
      const tryCompress = () => {
        canvas.toBlob((blob) => {
          if (!blob) { reject(new Error('Compression échouée')); return; }
          if (blob.size <= MAX_SIZE_BYTES || quality <= 0.3) resolve(blob);
          else { quality -= 0.1; tryCompress(); }
        }, 'image/jpeg', quality);
      };
      tryCompress();
    };
    img.onerror = reject;
    img.src = objectUrl;
  });
}

const ToolbarBtn = ({ onClick, active, title, children, disabled }) => (
  <button
    type="button"
    onMouseDown={(e) => { e.preventDefault(); if (!disabled) onClick(); }}
    title={title}
    disabled={disabled}
    style={{
      background: active ? 'var(--cafe-fg, #1a1a1a)' : 'transparent',
      color: active ? 'var(--cafe-bg, #f5f0e8)' : disabled ? '#aaa' : 'inherit',
      border: '1px solid var(--cafe-border, #ccc)',
      borderRadius: 3,
      padding: '3px 8px',
      cursor: disabled ? 'default' : 'pointer',
      fontSize: 13,
      fontFamily: 'inherit',
      lineHeight: 1.4,
    }}
  >
    {children}
  </button>
);

const Separator = () => (
  <div style={{ width: 1, background: 'var(--cafe-border, #ccc)', margin: '0 4px', alignSelf: 'stretch' }} />
);

// Modal de sélection de taille avant upload
function SizePickerModal({ file, onConfirm, onCancel }) {
  const [selected, setSelected] = useState('100%');
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <div style={{
        background: 'var(--cafe-bg, #f5f0e8)', border: '1px solid var(--cafe-fg, #1a1a1a)',
        borderRadius: 6, padding: '20px 24px', minWidth: 280,
        fontFamily: 'inherit',
      }}>
        <p style={{ margin: '0 0 12px', fontWeight: 600, fontSize: 14 }}>
          Taille de l'image dans le contenu
        </p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {SIZE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSelected(opt.value)}
              style={{
                flex: 1,
                padding: '8px 4px',
                border: '1px solid var(--cafe-fg, #1a1a1a)',
                borderRadius: 3,
                background: selected === opt.value ? 'var(--cafe-fg, #1a1a1a)' : 'transparent',
                color: selected === opt.value ? 'var(--cafe-bg, #f5f0e8)' : 'inherit',
                cursor: 'pointer',
                fontSize: 13,
                fontFamily: 'inherit',
                fontWeight: selected === opt.value ? 600 : 400,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {/* Aperçu proportionnel */}
        <div style={{
          height: 6, background: 'var(--cafe-border, #ccc)', borderRadius: 3,
          marginBottom: 16, position: 'relative',
        }}>
          <div style={{
            height: '100%', width: selected, background: 'var(--cafe-fg, #1a1a1a)',
            borderRadius: 3, transition: 'width 0.15s',
          }} />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onCancel} style={{
            padding: '6px 14px', border: '1px solid var(--cafe-border, #ccc)',
            borderRadius: 3, background: 'transparent', cursor: 'pointer',
            fontFamily: 'inherit', fontSize: 13,
          }}>Annuler</button>
          <button type="button" onClick={() => onConfirm(selected)} style={{
            padding: '6px 14px', border: '1px solid var(--cafe-fg, #1a1a1a)',
            borderRadius: 3, background: 'var(--cafe-fg, #1a1a1a)',
            color: 'var(--cafe-bg, #f5f0e8)', cursor: 'pointer',
            fontFamily: 'inherit', fontSize: 13, fontWeight: 600,
          }}>Insérer</button>
        </div>
      </div>
    </div>
  );
}

export default function RichTextEditor({ value, onChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [imageSelected, setImageSelected] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      ImageWithSize.configure({ allowBase64: false }),
      Link.configure({ openOnClick: false }),
      Youtube.configure({ width: '100%', height: 360, nocookie: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Commencez à écrire...' }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // Appelé quand l'utilisateur confirme la taille dans le modal
  const handleSizeConfirm = useCallback(async (width) => {
    const file = pendingFile;
    setPendingFile(null);
    if (!file || !editor) return;

    setUploading(true);
    setUploadMsg('');
    try {
      const compressed = await compressImage(file);
      const sizeKo = Math.round(compressed.size / 1024);
      const path = `posts/${Date.now()}.jpg`;
      const { error } = await supabase.storage.from('media').upload(path, compressed, {
        contentType: 'image/jpeg', upsert: false,
      });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(path);
      editor.chain().focus().setImage({ src: publicUrl, alt: file.name, width }).run();
      setUploadMsg(`✓ Uploadée (${sizeKo} Ko)`);
      setTimeout(() => setUploadMsg(''), 3000);
    } catch (err) {
      setUploadMsg(`Erreur : ${err.message}`);
    } finally {
      setUploading(false);
    }
  }, [editor, pendingFile]);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setPendingFile(file); // ouvre le modal de taille
  }, []);

  const addImageByUrl = useCallback(() => {
    const url = window.prompt("URL de l'image :");
    if (!url || !editor) return;
    const width = window.prompt('Largeur ? (ex: 100%, 50%, 300px)', '100%') || '100%';
    editor.chain().focus().setImage({ src: url, width }).run();
  }, [editor]);

  const addYoutube = useCallback(() => {
    const url = window.prompt('URL YouTube ou Vimeo :');
    if (url && editor) editor.chain().focus().setYoutubeVideo({ src: url }).run();
  }, [editor]);

  const addIframe = useCallback(() => {
    const url = window.prompt("URL de l'iframe :");
    if (url && editor) {
      editor.chain().focus().insertContent(
        `<iframe src="${url}" frameborder="0" allowfullscreen style="width:100%;height:360px;display:block;"></iframe>`
      ).run();
    }
  }, [editor]);

  const setLink = useCallback(() => {
    const prev = editor?.getAttributes('link').href || '';
    const url = window.prompt('URL du lien :', prev);
    if (url === null) return;
    if (url === '') editor?.chain().focus().unsetLink().run();
    else editor?.chain().focus().setLink({ href: url }).run();
  }, [editor]);

  const resizeSelected = useCallback((width) => {
    editor?.chain().focus().updateAttributes('image', { width }).run();
  }, [editor]);

  const alignSelected = useCallback((align) => {
    editor?.chain().focus().updateAttributes('image', { align }).run();
  }, [editor]);

  if (!editor) return null;

  return (
    <>
      {/* Modal de sélection de taille */}
      {pendingFile && (
        <SizePickerModal
          file={pendingFile}
          onConfirm={handleSizeConfirm}
          onCancel={() => setPendingFile(null)}
        />
      )}

      <div style={{ border: '1px solid var(--cafe-border, #ccc)', borderRadius: 4 }}>
        {/* Toolbar */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 4, padding: '6px 8px',
          borderBottom: '1px solid var(--cafe-border, #ccc)',
          background: 'var(--cafe-surface, #f0ebe0)',
          position: 'sticky', top: 0, zIndex: 5,
        }}>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Gras"><b>B</b></ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italique"><i>I</i></ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Souligné"><u>U</u></ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Barré"><s>S</s></ToolbarBtn>

          <Separator />

          <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Titre 1">H1</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Titre 2">H2</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Titre 3">H3</ToolbarBtn>

          <Separator />

          <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Liste">• Liste</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Liste numérotée">1. Liste</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Citation">❝</ToolbarBtn>

          <Separator />

          <ToolbarBtn onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Gauche">⬅</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Centrer">↔</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Droite">➡</ToolbarBtn>

          <Separator />

          <ToolbarBtn onClick={setLink} active={editor.isActive('link')} title="Lien">🔗</ToolbarBtn>

          <ToolbarBtn onClick={() => fileInputRef.current?.click()} title="Uploader une image" disabled={uploading}>
            {uploading ? '⏳' : '⬆ Image'}
          </ToolbarBtn>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />

          <ToolbarBtn onClick={addImageByUrl} title="Image par URL">🖼 URL</ToolbarBtn>
          <ToolbarBtn onClick={addYoutube} title="YouTube / Vimeo">▶ Vidéo</ToolbarBtn>
          <ToolbarBtn onClick={addIframe} title="Iframe embed">&lt;/&gt; Iframe</ToolbarBtn>

          <Separator />

          <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} title="Annuler">↩</ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} title="Rétablir">↪</ToolbarBtn>
        </div>

        {/* Barre contextuelle image */}
        {imageSelected && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px',
            borderBottom: '1px solid var(--cafe-border, #ccc)',
            background: '#1a1a1a', flexWrap: 'wrap',
          }}>
            <span style={{ color: '#f5f0e8', fontSize: 11 }}>Taille :</span>
            {SIZE_OPTIONS.map(opt => (
              <button key={opt.value} type="button"
                onMouseDown={(e) => { e.preventDefault(); resizeSelected(opt.value); }}
                style={{ padding: '2px 8px', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 3, background: 'transparent', color: '#f5f0e8', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}
              >{opt.label}</button>
            ))}
            <span style={{ color: 'rgba(255,255,255,0.3)', margin: '0 2px' }}>|</span>
            <span style={{ color: '#f5f0e8', fontSize: 11 }}>Alignement :</span>
            {ALIGN_OPTIONS.map(opt => (
              <button key={opt.value} type="button" title={opt.title}
                onMouseDown={(e) => { e.preventDefault(); alignSelected(opt.value); }}
                style={{ padding: '2px 8px', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 3, background: 'transparent', color: '#f5f0e8', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}
              >{opt.label}</button>
            ))}
          </div>
        )}

        {uploadMsg && (
          <div style={{
            padding: '4px 10px', fontSize: 12,
            color: uploadMsg.startsWith('✓') ? 'green' : 'red',
            borderBottom: '1px solid var(--cafe-border, #ccc)',
            background: 'var(--cafe-surface, #f0ebe0)',
          }}>
            {uploadMsg}
          </div>
        )}

        <div
          onClick={(e) => setImageSelected(e.target.tagName === 'IMG')}
        >
          <EditorContent
            editor={editor}
            style={{ minHeight: 240, padding: '12px', fontSize: 14, lineHeight: 1.6 }}
          />
        </div>
      </div>
    </>
  );
}
