'use client';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import PinDialog from './PinDialog';
import { SITE } from '@/lib/site';

const Editor = dynamic(() => import('./Editor'), {
  ssr: false,
  loading: () => <p className="note pad">Memuat editor…</p>,
});

const fmt = (iso) => {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(iso)) + ' WIB';
  } catch { return null; }
};

export default function Board({ initialHtml, initialUpdatedAt }) {
  const [html, setHtml] = useState(initialHtml);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [admin, setAdmin] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState(initialHtml);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const taps = useRef({ n: 0, t: 0 });

  useEffect(() => {
    fetch('/api/auth', { cache: 'no-store' }).then((r) => r.json()).then((d) => setAdmin(!!d.admin)).catch(() => {});
  }, []);

  const startEdit = useCallback(() => { setDraft(html); setDirty(false); setError(''); setEditing(true); }, [html]);
  const request = useCallback(() => {
    if (admin) startEdit();
    else { setNotice(''); setPinOpen(true); }
  }, [admin, startEdit]);

  // Pintu masuk tersembunyi: Alt+Shift+E, atau ketuk logo 5x berturut-turut.
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyE') { e.preventDefault(); if (!editing) request(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [request, editing]);

  useEffect(() => {
    if (!(editing && dirty)) return;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [editing, dirty]);

  const tapLogo = () => {
    const now = Date.now(), t = taps.current;
    t.n = now - t.t > 2000 ? 1 : t.n + 1;
    t.t = now;
    if (t.n >= 5) { t.n = 0; request(); }
  };

  const onLogin = () => { setAdmin(true); setPinOpen(false); if (!editing) startEdit(); };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const r = await fetch('/api/board', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ html: draft }) });
      if (r.status === 401) {
        setAdmin(false);
        setNotice('Sesi berakhir. Masukkan PIN lagi; tulisan Anda belum hilang.');
        setPinOpen(true);
        return;
      }
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Gagal menyimpan.');
      setHtml(d.html); setUpdatedAt(d.updatedAt); setDirty(false); setEditing(false);
    } catch (e) {
      setError(e.message || 'Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    if (dirty && !window.confirm('Buang perubahan yang belum disimpan?')) return;
    setEditing(false);
  };
  const logout = async () => {
    if (editing && dirty && !window.confirm('Buang perubahan yang belum disimpan?')) return;
    await fetch('/api/auth', { method: 'DELETE' }).catch(() => {});
    setAdmin(false); setEditing(false);
  };

  const stamp = fmt(updatedAt);

  return (
    <>
      <header className="nav">
        <span className="logo" onClick={tapLogo}>TRIMEKA</span>
        <span className="nav-r">Papan Publik</span>
      </header>

      {admin && !editing && (
        <div className="adminbar">
          <span>Sesi admin aktif</span>
          <div className="row">
            <button className="btn btn-outline" onClick={logout}>Keluar</button>
            <button className="btn btn-ivory" onClick={startEdit}>Edit</button>
          </div>
        </div>
      )}
      {editing && (
        <div className="adminbar">
          <span>{error ? <span className="err">{error}</span> : dirty ? 'Perubahan belum disimpan' : 'Mode edit'}</span>
          <div className="row">
            <button className="btn btn-outline" onClick={cancel} disabled={saving}>Batal</button>
            <button className="btn btn-clay" onClick={save} disabled={saving || !dirty}>{saving ? 'Menyimpan…' : 'Simpan'}</button>
          </div>
        </div>
      )}

      <section className="hero">
        <h1>{SITE.name}</h1>
        <p>{SITE.tagline}</p>
      </section>

      <main className="wrap">
        <article className="card">
          {editing ? (
            <Editor initialHtml={draft} onChange={(h) => { setDraft(h); setDirty(true); }} />
          ) : (
            <div className="prose pad" dangerouslySetInnerHTML={{ __html: html }} />
          )}
        </article>
        {!editing && stamp && <p className="note">Terakhir diperbarui {stamp}</p>}
      </main>

      <footer className="footer">
        <span>{SITE.name}</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>

      {pinOpen && <PinDialog notice={notice} onClose={() => setPinOpen(false)} onSuccess={onLogin} />}
    </>
  );
}
