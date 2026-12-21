'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';

function Btn({ title, active, disabled, onClick, children }) {
  return (
    <button type="button" className={'tb' + (active ? ' on' : '')} title={title} aria-label={title}
      aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {children}
    </button>
  );
}

export default function Editor({ initialHtml, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: initialHtml,
    immediatelyRender: false,
    editorProps: { attributes: { class: 'prose editor-surface', 'aria-label': 'Isi papan' } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  if (!editor) return null;

  const c = () => editor.chain().focus();
  const block = [1, 2, 3].find((l) => editor.isActive('heading', { level: l }));
  const setBlock = (v) => (v === 'p' ? c().setParagraph().run() : c().setHeading({ level: Number(v) }).run());
  const setLink = () => {
    const prev = editor.getAttributes('link').href;
    const url = window.prompt('Alamat tautan (kosongkan untuk menghapus):', prev || 'https://');
    if (url === null) return;
    const u = url.trim();
    if (!u || u === 'https://') return c().extendMarkRange('link').unsetLink().run();
    c().extendMarkRange('link').setLink({ href: u }).run();
  };

  return (
    <div>
      <div className="toolbar" role="toolbar" aria-label="Format teks">
        <Btn title="Tebal" active={editor.isActive('bold')} onClick={() => c().toggleBold().run()}><b>B</b></Btn>
        <Btn title="Miring" active={editor.isActive('italic')} onClick={() => c().toggleItalic().run()}><i>I</i></Btn>
        <Btn title="Garis bawah" active={editor.isActive('underline')} onClick={() => c().toggleUnderline().run()}><u>U</u></Btn>
        <Btn title="Coret" active={editor.isActive('strike')} onClick={() => c().toggleStrike().run()}><s>S</s></Btn>
        <span className="sep" />
        <select className="tb-select" aria-label="Gaya paragraf" value={block ? String(block) : 'p'} onChange={(e) => setBlock(e.target.value)}>
          <option value="p">Paragraf</option>
          <option value="1">Judul 1</option>
          <option value="2">Judul 2</option>
          <option value="3">Judul 3</option>
        </select>
        <span className="sep" />
        <Btn title="Daftar poin" active={editor.isActive('bulletList')} onClick={() => c().toggleBulletList().run()}>• Poin</Btn>
        <Btn title="Daftar angka" active={editor.isActive('orderedList')} onClick={() => c().toggleOrderedList().run()}>1. Angka</Btn>
        <Btn title="Kutipan" active={editor.isActive('blockquote')} onClick={() => c().toggleBlockquote().run()}>Kutipan</Btn>
        <span className="sep" />
        {['left', 'center', 'right', 'justify'].map((a, i) => (
          <Btn key={a} title={`Rata ${['kiri', 'tengah', 'kanan', 'kiri-kanan'][i]}`} active={editor.isActive({ textAlign: a })} onClick={() => c().setTextAlign(a).run()}>
            {['Kiri', 'Tengah', 'Kanan', 'Rata'][i]}
          </Btn>
        ))}
        <span className="sep" />
        <Btn title="Tautan" active={editor.isActive('link')} onClick={setLink}>Tautan</Btn>
        <Btn title="Garis pemisah" onClick={() => c().setHorizontalRule().run()}>Garis</Btn>
        <Btn title="Hapus format" onClick={() => c().clearNodes().unsetAllMarks().run()}>Bersihkan</Btn>
        <span className="sep" />
        <Btn title="Urungkan" disabled={!editor.can().undo()} onClick={() => c().undo().run()}>Urungkan</Btn>
        <Btn title="Ulangi" disabled={!editor.can().redo()} onClick={() => c().redo().run()}>Ulangi</Btn>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
